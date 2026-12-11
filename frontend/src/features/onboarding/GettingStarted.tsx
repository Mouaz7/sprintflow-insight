import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { api } from '../../api/client';
import type { WorkspaceView } from '../../api/contracts';
import {
  membersQuery,
  preferencesQuery,
  sprintsQuery,
  tasksQuery,
} from '../../api/queries';
import { useT } from '../../shared/i18n/LanguageProvider';
import { InterfaceIcon } from '../../shared/ui/InterfaceIcons';
import { Notice } from '../../shared/ui/ui';
import { onboardingText } from './i18n';

type Step = {
  key: string;
  label: string;
  done: boolean;
  locked: boolean;
  action: string;
  run: () => void;
};

/**
 * One checklist for new people on the overview: project, task, teammate and
 * sprint. Each step ticks itself off from real data and can be hidden.
 */
export function GettingStarted({
  projectId,
  onNavigate,
  onNewTask,
}: {
  projectId: number | undefined;
  onNavigate: (view: WorkspaceView) => void;
  onNewTask: () => void;
}) {
  const t = useT(onboardingText);
  const client = useQueryClient();
  const preferences = useQuery(preferencesQuery);
  const enabled = projectId !== undefined;
  // The overview reads the same queries, so these come from the cache.
  const members = useQuery({ ...membersQuery(projectId ?? 0), enabled });
  const tasks = useQuery({ ...tasksQuery(projectId ?? 0), enabled });
  const sprints = useQuery({ ...sprintsQuery(projectId ?? 0), enabled });
  const taskCount = tasks.data?.length ?? 0;
  const hasActiveSprint = !!sprints.data?.some(
    (sprint) => sprint.status === 'Active',
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (preferences.data?.onboardingCompleted !== false) return null;
  const hasProject = projectId !== undefined;
  const steps: Step[] = [
    {
      key: 'project',
      label: t('stepProject'),
      done: hasProject,
      locked: false,
      action: t('doProject'),
      run: () => onNavigate('projects'),
    },
    {
      key: 'task',
      label: t('stepTask'),
      done: taskCount > 0,
      locked: !hasProject,
      action: t('doTask'),
      run: onNewTask,
    },
    {
      key: 'invite',
      label: t('stepInvite'),
      done: (members.data?.length ?? 0) > 1,
      locked: !hasProject,
      action: t('doInvite'),
      run: () => onNavigate('projects'),
    },
    {
      key: 'sprint',
      label: t('stepSprint'),
      done: hasActiveSprint,
      locked: !hasProject,
      action: t('doSprint'),
      run: () => onNavigate('sprints'),
    },
  ];
  const done = steps.filter((step) => step.done).length;
  async function hide() {
    setBusy(true);
    setError('');
    try {
      await api('/auth/preferences', {
        method: 'PUT',
        body: JSON.stringify({ onboardingCompleted: true }),
      });
      await client.invalidateQueries({ queryKey: preferencesQuery.queryKey });
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="getting-started surface" aria-labelledby="gs-title">
      <header className="section-heading">
        <div>
          <h2 id="gs-title">{t('checklistTitle')}</h2>
          <p className="quiet-state">
            {done === steps.length
              ? t('allDone')
              : t('checklistProgress', { done, total: steps.length })}
          </p>
        </div>
        <button
          type="button"
          className="text-button"
          disabled={busy}
          onClick={() => void hide()}
        >
          {t('hideChecklist')}
        </button>
      </header>
      {done < steps.length && (
        <>
          <progress value={done} max={steps.length} aria-hidden="true" />
          <ol className="getting-started-steps">
            {steps.map((step) => (
              <li
                key={step.key}
                className={
                  step.done ? 'is-done' : step.locked ? 'is-locked' : ''
                }
              >
                <span className="getting-started-mark" aria-hidden="true">
                  {step.done && <InterfaceIcon name="check" size={14} />}
                </span>
                <span className="getting-started-label">
                  {step.label}
                  {step.done && (
                    <span className="sr-only">, {t('stepDone')}</span>
                  )}
                  {!step.done && step.locked && (
                    <small>{t('stepLocked')}</small>
                  )}
                </span>
                {!step.done && (
                  <button
                    type="button"
                    className="secondary-action"
                    disabled={step.locked}
                    onClick={step.run}
                  >
                    {step.action}
                  </button>
                )}
              </li>
            ))}
          </ol>
        </>
      )}
      <Notice error={error} />
    </section>
  );
}
