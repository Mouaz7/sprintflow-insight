import {
  cloneElement,
  isValidElement,
  useId,
  type ReactElement,
  type ReactNode,
} from 'react';
import { useLanguage } from '../i18n/LanguageProvider';
import { localizeMessage } from '../i18n/messages';

type ControlProps = {
  id?: string | undefined;
  'aria-describedby'?: string | undefined;
  'aria-invalid'?: boolean | 'true' | 'false' | undefined;
  'aria-required'?: boolean | undefined;
};

/**
 * A labelled form control with optional help text and an error that is tied
 * to the control, so screen readers announce it when the field is focused.
 */
export function Field({
  label,
  hint,
  error,
  required = false,
  className,
  children,
}: {
  label: ReactNode;
  hint?: ReactNode;
  /** An English source message; it is translated when rendered. */
  error?: string | undefined;
  required?: boolean;
  className?: string;
  children: ReactElement<ControlProps>;
}) {
  const generated = useId();
  const { language } = useLanguage();
  const control = isValidElement(children) ? children : null;
  const id = control?.props.id ?? `${generated}-control`;
  const hintId = hint ? `${generated}-hint` : undefined;
  const errorId = error ? `${generated}-error` : undefined;
  const describedBy = [control?.props['aria-describedby'], hintId, errorId]
    .filter(Boolean)
    .join(' ');
  return (
    <div
      className={['field', error ? 'field-invalid' : '', className ?? '']
        .filter(Boolean)
        .join(' ')}
    >
      <label className="field-label" htmlFor={id}>
        {label}
        {required && (
          <span className="field-required" aria-hidden="true">
            {' *'}
          </span>
        )}
      </label>
      {control &&
        cloneElement(control, {
          id,
          'aria-describedby': describedBy || undefined,
          'aria-invalid': error ? true : control.props['aria-invalid'],
          'aria-required': required || control.props['aria-required'],
        })}
      {hint && (
        <small id={hintId} className="field-hint">
          {hint}
        </small>
      )}
      {error && (
        <p id={errorId} className="field-error">
          {localizeMessage(error, language)}
        </p>
      )}
    </div>
  );
}
