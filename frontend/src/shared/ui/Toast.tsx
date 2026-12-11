import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useLanguage, useT } from '../i18n/LanguageProvider';
import { localizeMessage } from '../i18n/messages';
import { uiText } from './i18n';
import { InterfaceIcon } from './InterfaceIcons';

export type ToastTone = 'success' | 'info' | 'error';
type Toast = { id: number; message: string; tone: ToastTone };
type ShowToast = (message: string, tone?: ToastTone) => void;

const ToastContext = createContext<ShowToast>(() => undefined);

/** Shows a short message that does not move focus or shift the layout. */
export const useToast = () => useContext(ToastContext);

// Success and info messages close on their own; errors stay until dismissed.
export const TOAST_TIMEOUT_MS = 6000;
const MAX_TOASTS = 3;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(1);
  const dismiss = useCallback(
    (id: number) => setToasts((all) => all.filter((item) => item.id !== id)),
    [],
  );
  const show = useCallback<ShowToast>((message, tone = 'success') => {
    const id = nextId.current++;
    setToasts((all) => [...all, { id, message, tone }].slice(-MAX_TOASTS));
  }, []);
  const value = useMemo(() => show, [show]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastRegion toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  );
}

function ToastRegion({
  toasts,
  dismiss,
}: {
  toasts: Toast[];
  dismiss: (id: number) => void;
}) {
  const t = useT(uiText);
  // The live region stays mounted so screen readers announce new messages.
  return (
    <div className="toast-region" role="region" aria-label={t('messages')}>
      <div aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} dismiss={dismiss} />
        ))}
      </div>
    </div>
  );
}

function ToastItem({
  toast,
  dismiss,
}: {
  toast: Toast;
  dismiss: (id: number) => void;
}) {
  const t = useT(uiText);
  const { language } = useLanguage();
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (toast.tone === 'error' || paused) return;
    const timer = window.setTimeout(() => dismiss(toast.id), TOAST_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [toast, paused, dismiss]);
  return (
    <div
      className={`toast toast-${toast.tone}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <InterfaceIcon
        name={
          toast.tone === 'error'
            ? 'alert'
            : toast.tone === 'info'
              ? 'info'
              : 'check'
        }
      />
      <p>{localizeMessage(toast.message, language)}</p>
      <button
        type="button"
        className="toast-dismiss"
        aria-label={t('dismiss')}
        onClick={() => dismiss(toast.id)}
      >
        <InterfaceIcon name="close" size={16} />
      </button>
    </div>
  );
}
