import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

export type Tab = {
  id: string;
  label: string;
  /** A short count or status shown after the label. */
  badge?: ReactNode;
  content: ReactNode;
};

/**
 * WAI-ARIA tabs with automatic activation: arrow keys, Home and End move
 * between tabs, and only the selected tab is in the Tab order.
 */
export function Tabs({
  label,
  tabs,
  value,
  onChange,
  className,
}: {
  label: string;
  tabs: Tab[];
  value?: string;
  onChange?: (id: string) => void;
  className?: string;
}) {
  const base = useId();
  const [internal, setInternal] = useState(tabs[0]?.id ?? '');
  const selected = tabs.some((tab) => tab.id === (value ?? internal))
    ? (value ?? internal)
    : (tabs[0]?.id ?? '');
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  function select(id: string, focus = false) {
    if (value === undefined) setInternal(id);
    onChange?.(id);
    if (focus) refs.current[id]?.focus();
  }
  function onKeyDown(event: KeyboardEvent, index: number) {
    const last = tabs.length - 1;
    const target =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : undefined;
    if (target === undefined) return;
    event.preventDefault();
    const tab = tabs[target];
    if (tab) select(tab.id, true);
  }

  const current = tabs.find((tab) => tab.id === selected);
  return (
    <div className={['tabs', className ?? ''].filter(Boolean).join(' ')}>
      <div role="tablist" aria-label={label} className="tab-list">
        {tabs.map((tab, index) => (
          <button
            key={tab.id}
            ref={(node) => {
              refs.current[tab.id] = node;
            }}
            type="button"
            role="tab"
            id={`${base}-tab-${tab.id}`}
            aria-selected={tab.id === selected}
            aria-controls={`${base}-panel-${tab.id}`}
            tabIndex={tab.id === selected ? 0 : -1}
            className="tab"
            onClick={() => select(tab.id)}
            onKeyDown={(event) => onKeyDown(event, index)}
          >
            {tab.label}
            {tab.badge !== undefined && (
              <span className="tab-badge">{tab.badge}</span>
            )}
          </button>
        ))}
      </div>
      {current && (
        <div
          role="tabpanel"
          id={`${base}-panel-${current.id}`}
          aria-labelledby={`${base}-tab-${current.id}`}
          className="tab-panel"
          tabIndex={0}
        >
          {current.content}
        </div>
      )}
    </div>
  );
}
