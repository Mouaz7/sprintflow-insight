import { useEffect, useId, useRef, useState } from 'react';
import {
  lastActivityRequest,
  recentlyActive,
  watchInteraction,
} from '../api/activity';
import { api, isSessionExpired } from '../api/client';
import { useT } from '../shared/i18n/LanguageProvider';
import { useTheme } from '../shared/theme/ThemeProvider';
import { useToast } from '../shared/ui/Toast';
import { useModalFocus } from '../shared/ui/ui';
import { appText } from './i18n';

type SessionStatus = { idleTimeoutSeconds: number; remainingSeconds: number };

/** The warning opens this long before the session would end. */
export const WARNING_MS = 120_000;
const CHECK_EVERY_MS = 15_000;

function validStatus(value: unknown): value is SessionStatus {
  const status = value as Partial<SessionStatus> | null;
  return (
    typeof status?.idleTimeoutSeconds === 'number' &&
    typeof status.remainingSeconds === 'number' &&
    status.idleTimeoutSeconds > 0
  );
}

async function readStatus(extend = false) {
  const status = await api<unknown>(
    extend ? '/auth/session/extend' : '/auth/session',
    extend ? { method: 'POST' } : {},
  );
  return validStatus(status) ? status : undefined;
}

type Session = { timeoutMs: number; deadline: number };

function toSession(status: SessionStatus): Session {
  return {
    timeoutMs: status.idleTimeoutSeconds * 1000,
    deadline: Date.now() + status.remainingSeconds * 1000,
  };
}

function clock(ms: number) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

/**
 * Warns before a session ends for inactivity and lets the person extend it
 * (WCAG 2.2.1). Someone who is typing without saving is extended silently;
 * only a person who has been away sees the warning.
 */
export function SessionTimeout({
  onSignOut,
  checkEveryMs = CHECK_EVERY_MS,
}: {
  onSignOut: () => Promise<void>;
  checkEveryMs?: number;
}) {
  const [session, setSession] = useState<Session>();
  const [warningUntil, setWarningUntil] = useState<number>();
  const toast = useToast();
  const t = useT(appText);

  useEffect(() => watchInteraction(window), []);

  useEffect(() => {
    let active = true;
    readStatus()
      .then((status) => {
        if (active && status) setSession(toSession(status));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session || warningUntil !== undefined) return;
    let running = false;
    const check = async () => {
      // Requests from this tab move the deadline without asking the server.
      const local = Math.max(
        session.deadline,
        lastActivityRequest() + session.timeoutMs,
      );
      if (running || local - Date.now() > WARNING_MS) return;
      running = true;
      try {
        // Someone typing a long description is not idle.
        const status = await readStatus(recentlyActive());
        if (!status) return;
        const next = toSession(status);
        setSession(next);
        // Another tab may have kept the session alive.
        if (next.deadline - Date.now() <= WARNING_MS)
          setWarningUntil(next.deadline);
      } catch {
        // An expired session signs out through the API client; offline waits.
      } finally {
        running = false;
      }
    };
    const timer = window.setInterval(() => void check(), checkEveryMs);
    return () => window.clearInterval(timer);
  }, [session, warningUntil, checkEveryMs]);

  if (warningUntil === undefined) return null;
  return (
    <SessionWarning
      until={warningUntil}
      onStay={async () => {
        const status = await readStatus(true);
        if (status) setSession(toSession(status));
        setWarningUntil(undefined);
        toast(t('sessionExtended'), 'success');
      }}
      onTimeUp={async () => {
        // The server confirms the end; its answer signs this tab out.
        const status = await readStatus().catch(() => undefined);
        if (!status) return;
        const next = toSession(status);
        setSession(next);
        setWarningUntil(
          next.deadline - Date.now() <= WARNING_MS ? next.deadline : undefined,
        );
      }}
      onSignOut={onSignOut}
    />
  );
}

function SessionWarning({
  until,
  onStay,
  onTimeUp,
  onSignOut,
}: {
  until: number;
  onStay: () => Promise<void>;
  onTimeUp: () => Promise<void>;
  onSignOut: () => Promise<void>;
}) {
  const t = useT(appText);
  const { theme } = useTheme();
  const root = useRef<HTMLDivElement>(null);
  const stayButton = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [now, setNow] = useState(Date.now);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const left = until - now;

  async function run(action: () => Promise<void>, failure: string) {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await action();
    } catch (cause) {
      if (!isSessionExpired(cause)) setError(failure);
    } finally {
      setBusy(false);
    }
  }
  const stay = () => void run(onStay, t('extendFailed'));
  // Escape keeps the safe choice: staying signed in.
  useModalFocus(stay, root);
  useEffect(() => stayButton.current?.focus(), []);

  useEffect(() => {
    let finished = false;
    const timer = window.setInterval(() => {
      const current = Date.now();
      setNow(current);
      if (!finished && current >= until) {
        finished = true;
        void onTimeUp();
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [until, onTimeUp]);

  return (
    <div
      data-theme={theme}
      role="presentation"
      className="modal-backdrop confirmation-backdrop"
    >
      <div
        ref={root}
        className="confirmation-card session-warning"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
      >
        <span className="eyebrow">{t('sessionWarningEyebrow')}</span>
        <h2 id={titleId}>{t('sessionWarningTitle')}</h2>
        <p id={descriptionId}>{t('sessionWarningBody')}</p>
        <p className="session-countdown">
          <span>{t('sessionTimeLeft')}</span>{' '}
          <strong role="timer">{clock(left)}</strong>
        </p>
        {error && (
          <p className="form-message error" role="alert">
            {error}
          </p>
        )}
        <div className="form-actions">
          <button
            type="button"
            className="secondary-action"
            disabled={busy}
            onClick={() => void run(onSignOut, t('logoutFailed'))}
          >
            {t('signOutNow')}
          </button>
          <button
            ref={stayButton}
            type="button"
            className="primary-action"
            disabled={busy}
            onClick={stay}
          >
            {t('staySignedIn')}
          </button>
        </div>
      </div>
    </div>
  );
}
