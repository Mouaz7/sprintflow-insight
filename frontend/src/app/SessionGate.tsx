import {
  type QueryClient,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Outlet, useMatch, useOutletContext } from 'react-router';
import { onSessionExpired } from '../api/activity';
import { api, ApiError, clearCsrfToken } from '../api/client';
import type { Session, User } from '../api/contracts';
import { meQuery, projectsQuery } from '../api/queries';
import { useT } from '../shared/i18n/LanguageProvider';
import {
  loadSessionWithOfflineFallback,
  watchOfflineQueries,
} from '../shared/offline/sessionCache';
import {
  clearOfflineAccount,
  verifyOfflineAccount,
} from '../shared/offline/storage';
import { appText } from './i18n';
import { SessionTimeout } from './SessionTimeout';

// Signed-in visits never download the sign-in page.
const AuthScreen = lazy(() =>
  import('../features/auth/AuthScreen').then((module) => ({
    default: module.AuthScreen,
  })),
);

export type SessionContext = {
  session: Session;
  refreshProjects: () => Promise<void>;
  changeUser: (user: User) => void;
  signedOut: () => void;
  logout: () => Promise<void>;
};

export function useSession() {
  return useOutletContext<SessionContext>();
}

// Cached data belongs to one account; the session query itself stays observed.
function forgetCachedAccount(queryClient: QueryClient) {
  queryClient.removeQueries({
    predicate: (query) => query.queryKey[0] !== meQuery.queryKey[0],
  });
}

function clearAccount(queryClient: QueryClient, accountId: number | undefined) {
  clearCsrfToken();
  void clearOfflineAccount(accountId).catch(() => undefined);
  queryClient.setQueryData(meQuery.queryKey, null);
  forgetCachedAccount(queryClient);
}

/** Loads the account and its projects; signed-out visitors get the sign-in page. */
export function SessionGate() {
  const t = useT(appText);
  const queryClient = useQueryClient();
  const resetPassword = useMatch('/reset-password');
  const me = useQuery({
    ...meQuery,
    queryFn: () => loadSessionWithOfflineFallback(queryClient),
    networkMode: 'always',
    refetchOnReconnect: 'always',
  });
  const projects = useQuery({ ...projectsQuery, enabled: Boolean(me.data) });
  const user = me.data;
  const accountId = user?.id;
  const [expired, setExpired] = useState(false);
  useEffect(
    () =>
      accountId === undefined
        ? undefined
        : watchOfflineQueries(queryClient, accountId),
    [accountId, queryClient],
  );

  async function refreshProjects() {
    await queryClient.fetchQuery({ ...projectsQuery, staleTime: 0 });
  }
  function forgetAccountData() {
    forgetCachedAccount(queryClient);
  }
  async function signedIn(next: User) {
    forgetAccountData();
    await verifyOfflineAccount(next).catch(() => undefined);
    await refreshProjects();
    queryClient.setQueryData(meQuery.queryKey, next);
  }
  function signedOut() {
    clearAccount(queryClient, accountId);
  }
  // Any request can learn that the session ended for inactivity.
  useEffect(
    () =>
      accountId === undefined
        ? undefined
        : onSessionExpired(() => {
            clearAccount(queryClient, accountId);
            setExpired(true);
          }),
    [accountId, queryClient],
  );

  const loading = (
    <main className="app-loading" role="status">
      {t('loadingApp')}
    </main>
  );
  if (me.isPending || (user && projects.isPending)) return loading;
  const failed =
    me.isError ||
    (user &&
      projects.isError &&
      !(projects.error instanceof ApiError && projects.error.status === 401));
  if (!user || !projects.data || resetPassword)
    return (
      <Suspense fallback={loading}>
        <AuthScreen
          onSignedIn={async (next) => {
            setExpired(false);
            await signedIn(next);
          }}
          initialError={
            expired ? t('sessionEnded') : failed ? t('workspaceFailed') : ''
          }
        />
      </Suspense>
    );
  const context: SessionContext = {
    session: { user, projects: projects.data },
    refreshProjects,
    changeUser: (next) => queryClient.setQueryData(meQuery.queryKey, next),
    signedOut,
    logout: async () => {
      try {
        await api('/auth/logout', { method: 'POST' });
      } catch (cause) {
        // A session that already ended is as good as logged out.
        if (!(cause instanceof ApiError && cause.status === 401)) throw cause;
      }
      signedOut();
    },
  };
  return (
    <>
      <SessionTimeout onSignOut={context.logout} />
      <Outlet context={context} />
    </>
  );
}
