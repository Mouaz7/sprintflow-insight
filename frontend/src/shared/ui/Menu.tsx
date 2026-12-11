import {
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { InterfaceIcon, type IconName } from './InterfaceIcons';

export type MenuItem =
  | {
      key: string;
      label: string;
      onSelect: () => void;
      icon?: IconName;
      tone?: 'danger';
      disabled?: boolean;
      /** Makes the item a radio choice, for example a language. */
      checked?: boolean;
      description?: string;
      /** Language of the label when it differs from the page, e.g. "Svenska". */
      lang?: string;
    }
  | { key: string; separator: true }
  | { key: string; heading: string };

const isAction = (
  item: MenuItem,
): item is Extract<MenuItem, { onSelect: () => void }> => 'onSelect' in item;

/**
 * A button that opens a list of actions (WAI-ARIA menu button pattern).
 * Arrow keys move between items, Escape closes and returns focus.
 */
export function Menu({
  trigger,
  label,
  items,
  align = 'end',
  className,
  triggerClassName = 'secondary-action',
  defaultOpen = false,
}: {
  trigger: ReactNode;
  /**
   * Accessible name for an icon-only trigger. Leave it out when the trigger
   * shows text, so the spoken name matches what is on screen (WCAG 2.5.3).
   */
  label?: string;
  items: MenuItem[];
  align?: 'start' | 'end';
  className?: string;
  triggerClassName?: string;
  /** Starts open; used by design-system previews. */
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [focusIndex, setFocusIndex] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const menuId = useId();
  const buttonId = useId();
  const actions = items.filter(isAction).filter((item) => !item.disabled);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);

  useEffect(() => {
    if (open) itemRefs.current[focusIndex]?.focus();
  }, [open, focusIndex]);

  function openAt(index: number) {
    setFocusIndex(index);
    setOpen(true);
  }
  function close(returnFocus = true) {
    setOpen(false);
    if (returnFocus) button.current?.focus();
  }
  function onTriggerKey(event: KeyboardEvent) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      openAt(0);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      openAt(Math.max(0, actions.length - 1));
    }
  }
  function onMenuKey(event: KeyboardEvent) {
    const last = actions.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: focusIndex >= last ? 0 : focusIndex + 1,
      ArrowUp: focusIndex <= 0 ? last : focusIndex - 1,
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setFocusIndex(moves[event.key] ?? 0);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      close();
    } else if (event.key === 'Tab') {
      close(false);
    }
  }

  let actionIndex = -1;
  return (
    <div
      ref={root}
      className={['menu', className ?? ''].filter(Boolean).join(' ')}
    >
      <button
        ref={button}
        id={buttonId}
        type="button"
        className={triggerClassName}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={label}
        onClick={() => (open ? close() : openAt(0))}
        onKeyDown={onTriggerKey}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={menuId}
          role="menu"
          tabIndex={-1}
          aria-labelledby={buttonId}
          className={`menu-popup menu-${align}`}
          onKeyDown={onMenuKey}
        >
          {items.map((item) => {
            if ('separator' in item)
              return (
                <div key={item.key} role="separator" className="menu-sep" />
              );
            if ('heading' in item)
              return (
                <div
                  key={item.key}
                  role="presentation"
                  className="menu-heading"
                >
                  {item.heading}
                </div>
              );
            const index = item.disabled ? -1 : ++actionIndex;
            return (
              <button
                key={item.key}
                ref={(node) => {
                  if (index >= 0) itemRefs.current[index] = node;
                }}
                type="button"
                role={item.checked === undefined ? 'menuitem' : 'menuitemradio'}
                aria-checked={item.checked}
                lang={item.lang}
                tabIndex={index === focusIndex ? 0 : -1}
                disabled={item.disabled}
                className={
                  item.tone === 'danger' ? 'menu-item danger' : 'menu-item'
                }
                onClick={() => {
                  close();
                  item.onSelect();
                }}
              >
                <span className="menu-item-icon" aria-hidden="true">
                  {item.checked ? (
                    <InterfaceIcon name="check" size={16} />
                  ) : item.icon ? (
                    <InterfaceIcon name={item.icon} size={16} />
                  ) : null}
                </span>
                <span className="menu-item-text">
                  {item.label}
                  {item.description && <small>{item.description}</small>}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
