import type { RefObject } from 'react';
import { Link } from 'react-router';
import type { Language, Project, User } from '../api/contracts';
import type { RealtimeStatus, Viewer } from '../features/realtime/connection';
import { PresenceAvatars } from '../features/realtime/PresenceAvatars';
import {
  CommandCenter,
  type SearchTarget,
} from '../features/search/CommandCenter';
import { useT } from '../shared/i18n/LanguageProvider';
import { InterfaceIcon } from '../shared/ui/InterfaceIcons';
import { Menu } from '../shared/ui/Menu';
import { useToast } from '../shared/ui/Toast';
import { appText } from './i18n';
import { NotificationBell } from './NotificationBell';

type Props = {
  user: User;
  projects: Project[];
  activeProjectId: number | undefined;
  onProject: (id: number) => void;
  canCreateTask: boolean;
  onSearch: (target: SearchTarget) => void;
  onNewTask: () => void;
  liveUpdatesPaused: boolean;
  onToggleLive: () => void;
  realtime: { viewers: Viewer[]; status: RealtimeStatus };
  language: Language;
  onLanguage: (language: Language) => void;
  darkMode: boolean;
  onTheme: () => void;
  onNotificationProject: (id: number) => void;
  onProfile: () => void;
  onLogout: () => Promise<void>;
  menuOpen: boolean;
  menuButton: RefObject<HTMLButtonElement | null>;
  onOpenMenu: () => void;
};

/**
 * Brand, project, search and the few things people check often. Language,
 * theme and signing out live in the account menu to keep the bar calm.
 */
export function WorkspaceHeader({
  user,
  projects,
  activeProjectId,
  onProject,
  canCreateTask,
  onSearch,
  onNewTask,
  liveUpdatesPaused,
  onToggleLive,
  realtime,
  language,
  onLanguage,
  darkMode,
  onTheme,
  onNotificationProject,
  onProfile,
  onLogout,
  menuOpen,
  menuButton,
  onOpenMenu,
}: Props) {
  const t = useT(appText);
  return (
    <header className="workspace-header">
      <div className="header-main">
        <Link
          className="brand brand-home"
          to="/overview"
          aria-label="SprintFlow"
        >
          <span className="brand-mark">
            <InterfaceIcon name="tasks" />
          </span>
          <strong>SprintFlow</strong>
        </Link>
        <button
          ref={menuButton}
          className="menu-toggle icon-button"
          type="button"
          aria-label={t('openMenu')}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={onOpenMenu}
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div className="header-controls">
          <label className="project-control">
            <span>{t('project')}</span>
            <select
              aria-label={t('project')}
              value={activeProjectId ?? ''}
              disabled={!projects.length}
              onChange={(e) => onProject(Number(e.target.value))}
            >
              <option value="" disabled>
                {t('noProjects')}
              </option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <CommandCenter
            projectId={activeProjectId}
            canCreateTask={canCreateTask}
            onNavigate={onSearch}
            onNewTask={onNewTask}
          />
          <div className="header-status">
            {activeProjectId !== undefined && (
              <LiveToggle
                paused={liveUpdatesPaused}
                status={realtime.status}
                onToggle={onToggleLive}
              />
            )}
            {!liveUpdatesPaused && (
              <PresenceAvatars
                viewers={realtime.viewers}
                selfId={user.id}
                status={realtime.status}
                language={language}
              />
            )}
            <NotificationBell onProject={onNotificationProject} />
            <AccountMenu
              user={user}
              language={language}
              onLanguage={onLanguage}
              darkMode={darkMode}
              onTheme={onTheme}
              onProfile={onProfile}
              onLogout={onLogout}
            />
          </div>
        </div>
      </div>
    </header>
  );
}

/** Shows whether project updates arrive live and pauses or resumes them. */
function LiveToggle({
  paused,
  status,
  onToggle,
}: {
  paused: boolean;
  status: RealtimeStatus;
  onToggle: () => void;
}) {
  const t = useT(appText);
  const state = paused ? 'paused' : status;
  return (
    <button
      type="button"
      className={`theme-toggle live-toggle live-${state}`}
      aria-label={t(paused ? 'pausedAction' : 'liveAction')}
      title={t(paused ? 'resumeLiveUpdates' : 'pauseLiveUpdates')}
      onClick={onToggle}
    >
      <InterfaceIcon name={paused ? 'pause' : 'live'} />
      <span className="live-dot" aria-hidden="true" />
    </button>
  );
}

function AccountMenu({
  user,
  language,
  onLanguage,
  darkMode,
  onTheme,
  onProfile,
  onLogout,
}: Pick<
  Props,
  | 'user'
  | 'language'
  | 'onLanguage'
  | 'darkMode'
  | 'onTheme'
  | 'onProfile'
  | 'onLogout'
>) {
  const t = useT(appText);
  const toast = useToast();
  const name = user.displayName || user.email;
  return (
    <Menu
      className="account-menu"
      triggerClassName="account-profile"
      trigger={
        <>
          <span className="avatar" aria-hidden="true">
            {user.avatarImage ? (
              <img src={user.avatarImage} alt="" />
            ) : (
              name.slice(0, 1).toUpperCase()
            )}
          </span>
          <span className="account-name">{name}</span>
          <span className="sr-only">, {t('accountMenu')}</span>
          <InterfaceIcon name="chevron-down" size={14} />
        </>
      }
      items={[
        {
          key: 'profile',
          label: t('profile'),
          icon: 'profile',
          onSelect: onProfile,
        },
        { key: 'language-sep', separator: true },
        { key: 'language', heading: t('language') },
        {
          key: 'en',
          label: 'English',
          lang: 'en',
          checked: language === 'EN',
          onSelect: () => onLanguage('EN'),
        },
        {
          key: 'sv',
          label: 'Svenska',
          lang: 'sv',
          checked: language === 'SV',
          onSelect: () => onLanguage('SV'),
        },
        { key: 'theme-sep', separator: true },
        {
          key: 'theme',
          label: t(darkMode ? 'switchToLight' : 'switchToDark'),
          icon: darkMode ? 'sun' : 'moon',
          onSelect: onTheme,
        },
        { key: 'logout-sep', separator: true },
        {
          key: 'logout',
          label: t('logOut'),
          icon: 'logout',
          tone: 'danger',
          onSelect: () => {
            onLogout().catch((cause: unknown) =>
              toast(
                cause instanceof Error ? cause.message : t('logoutFailed'),
                'error',
              ),
            );
          },
        },
      ]}
    />
  );
}
