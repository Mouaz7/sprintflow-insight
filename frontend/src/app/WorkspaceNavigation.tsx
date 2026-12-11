import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { useT } from '../shared/i18n/LanguageProvider';
import { InterfaceIcon } from '../shared/ui/InterfaceIcons';
import { useModalFocus } from '../shared/ui/ui';
import { appText } from './i18n';

export const navigationGroups = [
  ['workNavigation', ['overview', 'tasks', 'projects']],
  ['planNavigation', ['backlog', 'sprints', 'roadmap', 'calendar', 'poker']],
  [
    'insightNavigation',
    [
      'dashboard',
      'metrics',
      'flow',
      'forecast',
      'time',
      'updates',
      'retrospective',
    ],
  ],
  [
    'manageNavigation',
    ['organizations', 'fields', 'automation', 'data', 'profile', 'trash'],
  ],
] as const;

type GroupKey = (typeof navigationGroups)[number][0];
type NavigationKey = (typeof navigationGroups)[number][1][number];

const collapsedStorage = 'sprintflow-nav-collapsed-v1';
/** Matches `--tablet` in breakpoints.css: the sidebar shows from here up. */
export const DESKTOP_NAVIGATION = '(min-width: 1024px)';

function storedCollapsed(): GroupKey[] {
  try {
    const saved: unknown = JSON.parse(
      localStorage.getItem(collapsedStorage) ?? '[]',
    );
    return Array.isArray(saved)
      ? navigationGroups
          .map(([key]) => key)
          .filter((key) => saved.includes(key))
      : [];
  } catch {
    return [];
  }
}

/**
 * Which sidebar groups are folded away. Every group starts open; the choice is
 * kept in this browser, and the group holding the current page reopens.
 */
export function useNavigationGroups(current: string | undefined) {
  const currentGroup = navigationGroups.find(([, views]) =>
    (views as readonly string[]).includes(current ?? ''),
  )?.[0];
  const [collapsed, setCollapsed] = useState<GroupKey[]>(() =>
    storedCollapsed().filter((key) => key !== currentGroup),
  );
  const [seenGroup, setSeenGroup] = useState(currentGroup);
  if (seenGroup !== currentGroup) {
    // Opening a page reopens its group, so the current link is never hidden.
    setSeenGroup(currentGroup);
    if (currentGroup && collapsed.includes(currentGroup))
      setCollapsed(collapsed.filter((key) => key !== currentGroup));
  }
  return {
    collapsed,
    toggle: (key: GroupKey) => {
      const next = collapsed.includes(key)
        ? collapsed.filter((item) => item !== key)
        : [...collapsed, key];
      setCollapsed(next);
      try {
        localStorage.setItem(collapsedStorage, JSON.stringify(next));
      } catch {
        // Folding still works for this page.
      }
    },
  };
}

export function WorkspaceNavigation({
  mobile = false,
  current,
  collapsed,
  onToggle,
  onNavigate,
}: {
  mobile?: boolean;
  current: string | undefined;
  collapsed: readonly GroupKey[];
  onToggle: (key: GroupKey) => void;
  onNavigate: () => void;
}) {
  const t = useT(appText);
  const prefix = mobile ? 'mobile-nav' : 'nav';
  return (
    <nav aria-label={t(mobile ? 'mobileNavigation' : 'mainNavigation')}>
      {navigationGroups.map(([label, views]) => {
        const open = !collapsed.includes(label);
        const listId = `${prefix}-${label}`;
        return (
          <div
            key={label}
            className="nav-group"
            role="group"
            aria-label={t(label)}
          >
            <button
              type="button"
              className="nav-group-toggle"
              aria-expanded={open}
              aria-controls={listId}
              onClick={() => onToggle(label)}
            >
              <span>{t(label)}</span>
              <InterfaceIcon
                name={open ? 'chevron-down' : 'chevron-right'}
                size={14}
              />
            </button>
            <div id={listId} className="nav-group-links" hidden={!open}>
              {views.map((key: NavigationKey) => (
                <Link
                  key={key}
                  to={`/${key}`}
                  aria-current={current === key ? 'page' : undefined}
                  className={current === key ? 'active' : undefined}
                  onClick={onNavigate}
                >
                  <InterfaceIcon name={key} />
                  <span>{t(key)}</span>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </nav>
  );
}

export function MobileMenu({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose: () => void;
}) {
  const t = useT(appText);
  const ref = useRef<HTMLDivElement>(null);
  useModalFocus(onClose, ref);
  useEffect(() => {
    // Let the focus on the close button settle before scrolling the menu.
    const frame = requestAnimationFrame(() => {
      const navigation = ref.current?.querySelector('nav');
      const current = navigation?.querySelector('[aria-current="page"]');
      if (!navigation || !current) return;
      const overflow =
        current.getBoundingClientRect().bottom -
        navigation.getBoundingClientRect().bottom;
      if (overflow > 0) navigation.scrollTop += overflow + 16;
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    const desktop = window.matchMedia?.(DESKTOP_NAVIGATION);
    if (!desktop) return;
    const change = () => {
      if (desktop.matches) onClose();
    };
    desktop.addEventListener('change', change);
    return () => desktop.removeEventListener('change', change);
  }, [onClose]);
  return (
    <div
      role="presentation"
      className="mobile-menu-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        id="mobile-menu"
        className="mobile-menu"
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={t('navigation')}
      >
        <header>
          <strong>SprintFlow</strong>
          <button
            type="button"
            className="icon-button"
            aria-label={t('closeMenu')}
            onClick={onClose}
          >
            <InterfaceIcon name="close" size={16} />
          </button>
        </header>
        {children}
      </div>
    </div>
  );
}
