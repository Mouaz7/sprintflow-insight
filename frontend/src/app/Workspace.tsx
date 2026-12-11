import { useQuery } from '@tanstack/react-query';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import {
  Link,
  Navigate,
  Outlet,
  useLocation,
  useNavigate,
  useOutletContext,
} from 'react-router';
import { api } from '../api/client';
import type {
  Language,
  Project,
  Session,
  User,
  WorkspaceView,
} from '../api/contracts';
import { preferencesQuery, roleQuery } from '../api/queries';
import { useProjectRealtime } from '../features/realtime/useProjectRealtime';
import type { SearchTarget } from '../features/search/CommandCenter';
import { Onboarding } from '../features/onboarding/Onboarding';
import { useLanguage, useT } from '../shared/i18n/LanguageProvider';
import { DraftProjectsContext } from '../shared/lib/useDraftProject';
import { useTheme } from '../shared/theme/ThemeProvider';
import { ConfirmProvider, EditorProjectContext, Notice } from '../shared/ui/ui';
import { appText } from './i18n';
import { useSession } from './SessionGate';
import { WorkspaceHeader } from './WorkspaceHeader';
import {
  DESKTOP_NAVIGATION,
  MobileMenu,
  useNavigationGroups,
  WorkspaceNavigation,
} from './WorkspaceNavigation';

const OfflineBanner = lazy(() => import('../features/offline/OfflineBanner'));

export const workspaceViews: readonly WorkspaceView[] = [
  'overview',
  'projects',
  'fields',
  'automation',
  'data',
  'backlog',
  'sprints',
  'roadmap',
  'tasks',
  'metrics',
  'flow',
  'forecast',
  'poker',
  'time',
  'dashboard',
  'updates',
  'profile',
  'calendar',
  'retrospective',
  'trash',
];
const projectStorage = 'sprintflow-active-project';
const viewStorage = (userId: number) => `sprintflow-view-v1:${userId}`;
const projectFreeViews: readonly WorkspaceView[] = [
  'projects',
  'profile',
  'trash',
];

export function rememberedView(userId: number): WorkspaceView {
  try {
    const saved = sessionStorage.getItem(viewStorage(userId));
    return workspaceViews.find((view) => view === saved) ?? 'overview';
  } catch {
    return 'overview';
  }
}

function rememberView(userId: number, view: WorkspaceView) {
  try {
    sessionStorage.setItem(viewStorage(userId), view);
  } catch {
    // Navigation remains usable when browser storage is unavailable.
  }
}

function storedProject(projects: Project[]): number | undefined {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem(projectStorage);
  } catch {
    // Fall back to the first project.
  }
  return (
    projects.find((project) => project.id === Number(saved))?.id ??
    projects[0]?.id
  );
}

/** Shared state for the workspace pages, provided to every view route. */
export type WorkspaceContext = {
  session: Session;
  activeProject: Project | undefined;
  activeProjectId: number | undefined;
  setActiveProjectId: (id: number) => void;
  selectView: (view: WorkspaceView) => void;
  taskRequest: number;
  requestTask: () => void;
  clearTaskRequest: () => void;
  openGuide: () => void;
  refreshProjects: () => Promise<void>;
  changeUser: (user: User) => void;
  signedOut: () => void;
  logout: () => Promise<void>;
};

export function useWorkspace() {
  return useOutletContext<WorkspaceContext>();
}

export function WorkspaceLayout() {
  const { pathname } = useLocation();
  const { session } = useSession();
  // `/` opens the view this account last used in this browser tab.
  if (pathname === '/')
    return <Navigate to={`/${rememberedView(session.user.id)}`} replace />;
  return (
    <ConfirmProvider>
      <WorkspaceShell />
    </ConfirmProvider>
  );
}

function WorkspaceShell() {
  const { session, refreshProjects, changeUser, signedOut, logout } =
    useSession();
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const t = useT(appText);
  const navigate = useNavigate();
  const location = useLocation();
  const pathname = location.pathname.replace(/\/+$/, '') || '/';
  const view = workspaceViews.find((candidate) => pathname === `/${candidate}`);
  const organizationPage =
    pathname === '/organizations' || pathname.startsWith('/o/');
  const titleKey = view ?? (organizationPage ? 'organizations' : undefined);
  const viewTitle = titleKey ? t(titleKey) : '';
  useEffect(() => {
    const original = document.title;
    return () => {
      document.title = original;
    };
  }, []);
  useEffect(() => {
    document.title = viewTitle ? `${viewTitle} · SprintFlow` : 'SprintFlow';
  }, [viewTitle]);
  const [guideOpen, setGuideOpen] = useState(false);
  const [guideDismissed, setGuideDismissed] = useState(false);
  const [preferenceError, setPreferenceError] = useState('');
  const [selectedProjectId, setSelectedProjectId] = useState<
    number | undefined
  >(() => storedProject(session.projects));
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const focusAfterMenu = useRef<'navigation' | 'toggle' | null>(null);
  useEffect(() => {
    const target = focusAfterMenu.current;
    if (menuOpen || !target) return;
    focusAfterMenu.current = null;
    // Runs after the dialog's cleanup has removed `inert` from the page.
    if (target === 'toggle') menuButton.current?.focus();
    else
      document
        .querySelector<HTMLElement>('.header-navigation [aria-current="page"]')
        ?.focus();
  }, [menuOpen]);
  const [taskRequest, setTaskRequest] = useState(0);
  const [liveUpdatesPaused, setLiveUpdatesPaused] = useState(false);
  const darkMode = theme === 'dark';
  // A removed or inaccessible project falls back to the first available one.
  const activeProject =
    session.projects.find((project) => project.id === selectedProjectId) ??
    session.projects[0];
  const activeProjectId = activeProject?.id;
  const realtime = useProjectRealtime(
    liveUpdatesPaused ? undefined : activeProjectId,
  );
  const preferences = useQuery(preferencesQuery);
  const projectRole = useQuery({
    ...roleQuery(activeProjectId ?? 0),
    enabled: !!activeProjectId,
  });
  const canCreateTask =
    !activeProject?.archivedAt &&
    ['Owner', 'Admin', 'Member'].includes(projectRole.data?.role ?? '');
  const guideAvailable =
    !guideDismissed && preferences.data?.onboardingCompleted === false;

  useEffect(() => {
    try {
      if (activeProjectId === undefined)
        localStorage.removeItem(projectStorage);
      else localStorage.setItem(projectStorage, String(activeProjectId));
    } catch {
      // The selection still works for this page.
    }
  }, [activeProjectId]);
  useEffect(() => {
    if (view) rememberView(session.user.id, view);
  }, [session.user.id, view]);
  // Server preferences win over this browser's remembered appearance.
  const synced = useRef<unknown>(undefined);
  useEffect(() => {
    const value = preferences.data;
    if (!value || synced.current === value) return;
    synced.current = value;
    if (!['EN', 'SV'].includes(value.language) || value.version == null) return;
    setLanguage(value.language);
    setTheme(value.theme === 'dark' ? 'dark' : 'light');
  }, [preferences.data, setLanguage, setTheme]);

  function savePreference(body: Record<string, string>) {
    void api('/auth/preferences', {
      method: 'PUT',
      body: JSON.stringify(body),
    }).catch((cause: Error) => setPreferenceError(cause.message));
  }
  function changeLanguage(value: Language) {
    setLanguage(value);
    savePreference({ language: value });
  }
  function changeTheme() {
    const value = darkMode ? 'light' : 'dark';
    setTheme(value);
    savePreference({ theme: value });
  }
  function setActiveProjectId(id: number) {
    setSelectedProjectId(id);
    if (
      (view === 'tasks' ||
        view === 'forecast' ||
        view === 'poker' ||
        view === 'time' ||
        view === 'dashboard') &&
      location.search
    )
      void navigate(`/${view}`, { replace: true });
  }
  function selectView(next: WorkspaceView) {
    void navigate(`/${next}`);
    setMenuOpen(false);
  }
  function navigateSearch(target: SearchTarget) {
    if (target.projectId !== undefined) setSelectedProjectId(target.projectId);
    const params = new URLSearchParams();
    if (target.taskKey) params.set('task', target.taskKey);
    if (target.epicId !== undefined) params.set('epic', String(target.epicId));
    void navigate(`/${target.view}${params.size ? `?${params}` : ''}`);
    setMenuOpen(false);
  }
  const context: WorkspaceContext = {
    session,
    activeProject,
    activeProjectId,
    setActiveProjectId,
    selectView,
    taskRequest,
    requestTask: () => {
      setTaskRequest((n) => n + 1);
      selectView('tasks');
    },
    clearTaskRequest: () => setTaskRequest(0),
    openGuide: () => setGuideOpen(true),
    refreshProjects,
    changeUser,
    signedOut,
    logout,
  };
  const draftProjects = {
    projects: session.projects,
    onSelect: setActiveProjectId,
  };
  const groups = useNavigationGroups(titleKey);
  const nav = (mobile = false) => (
    <WorkspaceNavigation
      mobile={mobile}
      current={titleKey}
      collapsed={groups.collapsed}
      onToggle={groups.toggle}
      onNavigate={() => setMenuOpen(false)}
    />
  );
  return (
    <div className="workspace-shell" data-theme={theme}>
      <a className="skip-link" href="#workspace-page">
        {t('skipToContent')}
      </a>
      <WorkspaceHeader
        user={session.user}
        projects={session.projects}
        activeProjectId={activeProjectId}
        onProject={setActiveProjectId}
        canCreateTask={canCreateTask}
        onSearch={navigateSearch}
        onNewTask={context.requestTask}
        liveUpdatesPaused={liveUpdatesPaused}
        onToggleLive={() => setLiveUpdatesPaused((paused) => !paused)}
        realtime={realtime}
        language={language}
        onLanguage={changeLanguage}
        darkMode={darkMode}
        onTheme={changeTheme}
        onNotificationProject={(id) => {
          setActiveProjectId(id);
          selectView('tasks');
        }}
        onProfile={() => selectView('profile')}
        onLogout={logout}
        menuOpen={menuOpen}
        menuButton={menuButton}
        onOpenMenu={() => setMenuOpen(true)}
      />
      <aside className="header-navigation">{nav()}</aside>
      {menuOpen && (
        <MobileMenu
          onClose={() => {
            // Focus moves after the menu has unmounted and restored the page.
            focusAfterMenu.current = window.matchMedia?.(DESKTOP_NAVIGATION)
              .matches
              ? 'navigation'
              : 'toggle';
            setMenuOpen(false);
          }}
        >
          {nav(true)}
        </MobileMenu>
      )}
      <DraftProjectsContext value={draftProjects}>
        <EditorProjectContext
          value={
            !view || projectFreeViews.includes(view) ? undefined : activeProject
          }
        >
          <main className="workspace-content" id="workspace-page" tabIndex={-1}>
            <Suspense fallback={null}>
              <OfflineBanner
                key={session.user.id}
                accountId={session.user.id}
              />
            </Suspense>
            <Notice error={preferenceError} />
            {session.user.mfaEnrollmentRequired && (
              <section className="onboarding-banner">
                <p>{t('mfaRequired')}</p>
                <Link to="/profile">{t('setUpMfa')}</Link>
              </section>
            )}
            {guideAvailable &&
              !session.user.mfaEnrollmentRequired &&
              view === 'overview' &&
              session.projects.length === 0 && (
                <section className="onboarding-banner">
                  <p>{t('onboardingPrompt')}</p>
                  <button type="button" onClick={() => setGuideOpen(true)}>
                    {t('showIntroduction')}
                  </button>
                </section>
              )}
            <Outlet context={context} />
          </main>
        </EditorProjectContext>
      </DraftProjectsContext>
      {guideOpen && (
        <Onboarding
          onClose={() => {
            setGuideOpen(false);
            setGuideDismissed(true);
          }}
          onNavigate={selectView}
        />
      )}
    </div>
  );
}
