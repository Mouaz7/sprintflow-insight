import type { ReactNode } from 'react';

/** The readable name of a person: their display name, else their email. */
export function personLabel(
  name: string | null | undefined,
  email: string | null | undefined,
): string {
  const trimmed = name?.trim();
  if (trimmed) return trimmed;
  return email?.trim() ?? '';
}

/** The readable name for an email, looked up among the project's members. */
export function memberName(
  members:
    readonly { email: string; displayName?: string | null }[] | undefined,
  email: string,
): string {
  const lower = email.toLowerCase();
  const member = members?.find((item) => item.email.toLowerCase() === lower);
  return personLabel(member?.displayName, email);
}

/** One or two initials, from a name ("Ada Lovelace" → AL) or an email. */
export function initials(label: string): string {
  const source = label.includes('@') ? (label.split('@')[0] ?? '') : label;
  const words = source
    .split(/[\s._-]+/)
    .map((word) => word.trim())
    .filter(Boolean);
  const letters =
    words.length >= 2
      ? `${words[0]?.[0] ?? ''}${words.at(-1)?.[0] ?? ''}`
      : (words[0] ?? '?').slice(0, 2);
  return letters.toLocaleUpperCase() || '?';
}

const PALETTE_SIZE = 5;

/** A stable chart color index, so a person keeps the same avatar color. */
export function colorIndex(label: string): number {
  let hash = 0;
  for (const char of label.toLowerCase()) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return (hash % PALETTE_SIZE) + 1;
}

export function Avatar({
  name,
  email,
  size = 'md',
  showName = false,
}: {
  name?: string | null;
  email?: string | null;
  size?: 'sm' | 'md';
  /** Show the name next to the avatar; otherwise it is the accessible name. */
  showName?: boolean;
}) {
  const label = personLabel(name, email);
  const avatar = (
    <span
      className={`ui-avatar ui-avatar-${size} ui-avatar-color-${colorIndex(label)}`}
      aria-hidden={showName || undefined}
      role={showName ? undefined : 'img'}
      aria-label={showName ? undefined : label}
      title={showName ? undefined : label}
    >
      {initials(label)}
    </span>
  );
  if (!showName) return avatar;
  return (
    <span className="person">
      {avatar}
      <span className="person-name">{label}</span>
    </span>
  );
}

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'danger';

export function Badge({
  tone = 'neutral',
  children,
}: {
  tone?: BadgeTone;
  children: ReactNode;
}) {
  return (
    <span
      className={
        tone === 'neutral' ? 'status-badge' : `status-badge badge-${tone}`
      }
    >
      {children}
    </span>
  );
}
