import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Project, WorkspaceView } from '../../api/contracts';
import { useLanguage, useT } from '../i18n/LanguageProvider';
import { useTheme } from '../theme/ThemeProvider';
import { uiText } from './i18n';
import { localizeMessage } from '../i18n/messages';
import { PageGuide } from './PageGuide';
import { CloseButton } from './Button';

export const EditorProjectContext = createContext<
  Pick<Project, 'id' | 'name'> | undefined
>(undefined);

/**
 * What a confirmation is for. It sets the dialog title and the button text,
 * and only destructive intents get a red button.
 */
export type ConfirmIntent =
  | 'continue'
  | 'discard'
  | 'delete'
  | 'remove'
  | 'revoke'
  | 'trash'
  | 'disconnect'
  | 'stop';

const destructive: ReadonlySet<ConfirmIntent> = new Set([
  'discard',
  'delete',
  'remove',
  'revoke',
  'trash',
  'disconnect',
  'stop',
]);

type Confirm = (message: string, intent?: ConfirmIntent) => Promise<boolean>;

const ConfirmContext = createContext<Confirm>(async (message) =>
  window.confirm(message),
);
export const useConfirm = () => useContext(ConfirmContext);

// Hide and disable the background at every level, including nested dialogs.
function inertBackground(node: HTMLElement | null | undefined): HTMLElement[] {
  const background: HTMLElement[] = [];
  let branch: HTMLElement | null = node?.parentElement ?? null;
  while (branch?.parentElement) {
    for (const sibling of branch.parentElement.children) {
      if (
        sibling !== branch &&
        sibling instanceof HTMLElement &&
        !sibling.inert
      ) {
        sibling.inert = true;
        background.push(sibling);
      }
    }
    if (branch.parentElement === document.body) break;
    branch = branch.parentElement;
  }
  return background;
}

export function useModalFocus(
  close: () => void,
  root: React.RefObject<HTMLDivElement | null>,
) {
  const latestClose = useRef(close);
  useEffect(() => {
    latestClose.current = close;
  });
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const node = root.current;
    const background = inertBackground(node);
    const focusable = () =>
      [
        ...(node?.querySelectorAll<HTMLElement>(
          'button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,a[href],[tabindex="0"]',
        ) ?? []),
      ].filter((el) => !el.closest('[hidden]'));
    (focusable()[0] ?? node)?.focus();
    const keydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopImmediatePropagation();
        latestClose.current();
      }
      if (event.key === 'Tab') {
        const items = focusable();
        const first = items[0];
        const last = items.at(-1);
        if (!items.length) {
          event.preventDefault();
          node?.focus();
        } else if (
          event.shiftKey &&
          (document.activeElement === first ||
            !node?.contains(document.activeElement))
        ) {
          event.preventDefault();
          last?.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === last ||
            !node?.contains(document.activeElement))
        ) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    node?.addEventListener('keydown', keydown);
    return () => {
      node?.removeEventListener('keydown', keydown);
      background.forEach((element) => {
        element.inert = false;
      });
      document.body.style.overflow = previousOverflow;
      if (previous?.isConnected) previous.focus();
    };
  }, [root]);
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<{
    message: string;
    intent: ConfirmIntent;
    resolve: (value: boolean) => void;
  }>();
  const pending = useRef<typeof request>(undefined);
  const confirm: Confirm = (message, intent = 'continue') =>
    new Promise<boolean>((resolve) => {
      pending.current?.resolve(false);
      const next = { message, intent, resolve };
      pending.current = next;
      setRequest(next);
    });
  useEffect(
    () => () => {
      pending.current?.resolve(false);
    },
    [],
  );
  const finish = (value: boolean) => {
    pending.current?.resolve(value);
    pending.current = undefined;
    setRequest(undefined);
  };
  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {request && (
        <Confirmation
          message={request.message}
          intent={request.intent}
          onFinish={finish}
        />
      )}
    </ConfirmContext.Provider>
  );
}

type ConfirmCopyKey =
  | 'confirmTitle'
  | 'continueAction'
  | `${Exclude<ConfirmIntent, 'continue'>}${'Title' | 'Action'}`;

const confirmCopy: Record<
  ConfirmIntent,
  { title: ConfirmCopyKey; action: ConfirmCopyKey }
> = {
  continue: { title: 'confirmTitle', action: 'continueAction' },
  discard: { title: 'discardTitle', action: 'discardAction' },
  delete: { title: 'deleteTitle', action: 'deleteAction' },
  remove: { title: 'removeTitle', action: 'removeAction' },
  revoke: { title: 'revokeTitle', action: 'revokeAction' },
  trash: { title: 'trashTitle', action: 'trashAction' },
  disconnect: { title: 'disconnectTitle', action: 'disconnectAction' },
  stop: { title: 'stopTitle', action: 'stopAction' },
};

function Confirmation({
  message,
  intent,
  onFinish,
}: {
  message: string;
  intent: ConfirmIntent;
  onFinish: (value: boolean) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const t = useT(uiText);
  const { theme } = useTheme();
  useModalFocus(() => onFinish(false), root);
  return (
    <div
      data-theme={theme}
      role="presentation"
      className="modal-backdrop confirmation-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFinish(false);
      }}
    >
      <div
        ref={root}
        className="confirmation-card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
      >
        <span className="eyebrow">{t('confirmation')}</span>
        <h2 id={titleId}>{t(confirmCopy[intent].title)}</h2>
        <p id={descriptionId}>{message}</p>
        <div className="form-actions">
          <button
            type="button"
            className="secondary-action"
            onClick={() => onFinish(false)}
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            className={
              destructive.has(intent) ? 'danger-button' : 'primary-action'
            }
            onClick={() => onFinish(true)}
          >
            {t(confirmCopy[intent].action)}
          </button>
        </div>
      </div>
    </div>
  );
}

export function Drawer({
  title,
  children,
  onClose,
  dirty = false,
  busy = false,
  projectSelection,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  dirty?: boolean | undefined;
  busy?: boolean | undefined;
  projectSelection?:
    | {
        projects: Project[];
        value?: number | undefined;
        disabled: boolean;
        onChange: (id: number) => void;
      }
    | undefined;
}) {
  const root = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const confirm = useConfirm();
  const t = useT(uiText);
  const project = useContext(EditorProjectContext);
  const projectHelpId = useId();
  const closing = useRef(false);
  async function close() {
    if (busy || closing.current) return;
    closing.current = true;
    try {
      if (!dirty || (await confirm(t('discardChanges'), 'discard'))) onClose();
    } finally {
      closing.current = false;
    }
  }
  useModalFocus(close, root);
  // Saving disables the control that started it, which drops focus to the
  // page; keep it in the panel so Escape and Tab still work, then restore it.
  const lastFocus = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const active = document.activeElement;
    if (active && active !== document.body && active !== node) return;
    const previous = lastFocus.current;
    if (
      !busy &&
      previous?.isConnected &&
      node.contains(previous) &&
      !previous.matches(':disabled')
    )
      previous.focus();
    else if (active !== node) node.focus();
  }, [busy]);
  // A control that removes itself, such as a dismissed notice, also drops
  // focus to the page.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    let frame = 0;
    const recover = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const active = document.activeElement;
        if (node.isConnected && (!active || active === document.body))
          node.focus();
      });
    };
    node.addEventListener('focusout', recover);
    return () => {
      cancelAnimationFrame(frame);
      node.removeEventListener('focusout', recover);
    };
  }, []);
  return (
    <div
      role="presentation"
      className="modal-backdrop drawer-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) void close();
      }}
    >
      <div
        ref={root}
        className="editor-drawer"
        onFocus={(event) => {
          if (event.target !== event.currentTarget)
            lastFocus.current = event.target;
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        aria-busy={busy}
      >
        <header>
          <div>
            <span className="eyebrow">{t('workspaceEditor')}</span>
            <h2 id={titleId}>{title}</h2>
          </div>
          <CloseButton
            label={t('closePanel')}
            disabled={busy}
            onClick={close}
          />
        </header>
        <div className="drawer-body">
          {projectSelection ? (
            <label className="editor-project">
              <span>{t('project')}</span>
              <select
                aria-label={t('project')}
                aria-describedby={projectHelpId}
                value={
                  projectSelection.projects.some(
                    (item) => item.id === projectSelection.value,
                  )
                    ? projectSelection.value
                    : ''
                }
                disabled={projectSelection.disabled}
                onChange={(event) =>
                  projectSelection.onChange(Number(event.target.value))
                }
              >
                <option value="" disabled>
                  {t('chooseProject')}
                </option>
                {projectSelection.projects.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
              <small id={projectHelpId}>{t('projectHelp')}</small>
            </label>
          ) : (
            project && (
              <p className="editor-project">
                <span>{t('project')}:</span>
                <strong>{project.name}</strong>
              </p>
            )
          )}
          {children}
        </div>
      </div>
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  action,
  guide,
}: {
  eyebrow: string;
  title: string;
  description?: string | undefined;
  action?: ReactNode | undefined;
  guide?: WorkspaceView | undefined;
}) {
  return (
    <header className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p className="page-lede">{description}</p>}
        {guide && <PageGuide view={guide} />}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </header>
  );
}

export function Notice({
  error,
  success,
}: {
  error?: string | undefined;
  success?: string | undefined;
}) {
  const { language } = useLanguage();
  return error ? (
    <p className="form-message error" role="alert">
      {localizeMessage(error, language)}
    </p>
  ) : success ? (
    <p className="form-message success" role="status">
      {success}
    </p>
  ) : null;
}
