import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { useT } from '../i18n/LanguageProvider';
import { uiText } from './i18n';
import { InterfaceIcon, type IconName } from './InterfaceIcons';

export type ButtonVariant =
  'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-outline';

// The variants map onto the existing class families, so screens that still use
// the classes directly look identical to screens that use this component.
const variantClass: Record<ButtonVariant, string> = {
  primary: 'primary-action',
  secondary: 'secondary-action',
  ghost: 'text-button',
  danger: 'danger-button',
  'danger-outline': 'secondary-action danger-action',
};

type NativeButton = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  busy = false,
  type = 'button',
  className,
  disabled,
  children,
  ...rest
}: NativeButton & {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  icon?: IconName;
  /** Keeps the label and width while a request runs; the button is disabled. */
  busy?: boolean;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
}) {
  const classes = [
    variantClass[variant],
    size === 'sm' ? 'button-small' : '',
    busy ? 'is-busy' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');
  return (
    <button
      {...rest}
      type={type}
      className={classes}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
    >
      {icon && <InterfaceIcon name={icon} size={size === 'sm' ? 16 : 18} />}
      {children}
    </button>
  );
}

/** A square button with an icon only; the label is required for screen readers. */
export function IconButton({
  icon,
  label,
  className,
  type = 'button',
  ...rest
}: NativeButton & {
  icon: IconName;
  label: string;
  type?: 'button' | 'submit';
}) {
  return (
    <button
      {...rest}
      type={type}
      className={['icon-button', className ?? ''].filter(Boolean).join(' ')}
      aria-label={label}
      title={rest.title ?? label}
    >
      <InterfaceIcon name={icon} />
    </button>
  );
}

export function CloseButton({
  label,
  ...rest
}: NativeButton & { label?: string }) {
  const t = useT(uiText);
  return <IconButton {...rest} icon="close" label={label ?? t('close')} />;
}
