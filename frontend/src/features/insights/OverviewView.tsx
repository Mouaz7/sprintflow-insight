import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Project, WorkspaceView } from '../../api/contracts';
import { membersQuery, sprintsQuery, tasksQuery } from '../../api/queries';
import { personLabel } from '../../shared/ui/Identity';
import { useLanguage, useT } from '../../shared/i18n/LanguageProvider';
import { InterfaceIcon } from '../../shared/ui/InterfaceIcons';
import { PageHeader } from '../../shared/ui/ui';
import { activitySummary } from './activityText';
import { boardStatus, healthStatus, insightsText } from './i18n';
import { activityQuery, metricsQuery } from './queries';

export function OverviewView({
  project,
  onNavigate,
  onNewTask,
  intro,
}: {
  project?: Project | undefined;
  onNavigate: (view: WorkspaceView) => void;
  onNewTask: () => void;
  /** Shown above the page content, e.g. the getting-started checklist. */
  intro?: ReactNode;
}) {
  const t = useT(insightsText);
  const { language, format } = useLanguage();
  const id = project?.id;
  const enabled = id !== undefined;
  const projectId = id ?? 0;
  const metricsResult = useQuery({
    ...metricsQuery(projectId, ''),
    enabled,
  });
  const tasksResult = useQuery({ ...tasksQuery(projectId), enabled });
  const sprintsResult = useQuery({ ...sprintsQuery(projectId), enabled });
  const activityResult = useQuery({ ...activityQuery(projectId), enabled });
  const membersResult = useQuery({ ...membersQuery(projectId), enabled });
  const nameOf = (email: string) =>
    personLabel(
      membersResult.data?.find((member) => member.email === email)?.displayName,
      email,
    );
  const metrics = metricsResult.data;
  const tasks = tasksResult.data;
  const sprints = sprintsResult.data;
  const activity = activityResult.data;
  const failed = [
    metricsResult.isError && `/projects/${id}/metrics`,
    tasksResult.isError && `/tasks?projectId=${id}`,
    sprintsResult.isError && `/sprints?projectId=${id}`,
    activityResult.isError && `/projects/${id}/activity`,
  ].filter((path): path is string => !!path);
  if (!project)
    return (
      <section className="page">
        <PageHeader
          guide="overview"
          eyebrow={t('yourWorkspace')}
          title={t('chooseProject')}
          description={t('sharedSpace')}
        />
        {intro}
        <div className="empty-state">
          <InterfaceIcon name="projects" />
          <h2>{t('nextInitiative')}</h2>
          <p>{t('createProjectHint')}</p>
          <button
            type="button"
            className="primary-action"
            onClick={() => onNavigate('projects')}
          >
            {t('createProject')}
          </button>
        </div>
      </section>
    );
  const health = metrics?.sprintHealth as { status?: string } | undefined;
  const activeSprint = sprints?.find((s) => s.status === 'Active');
  const work = tasks?.filter((t) => t.status !== 'Done').slice(0, 5);
  const recent = activity
    ?.slice()
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 4);
  const cards = [
    [
      t('tasks'),
      metrics ? String(metrics.taskCount ?? 0) : '—',
      t('inThisProject'),
      'tasks',
    ],
    [
      t('completion'),
      metrics ? `${metrics.completionRate ?? 0}%` : '—',
      t('ofAllWork'),
      'metrics',
    ],
    [
      t('throughput'),
      metrics ? String(metrics.throughputLast14Days ?? 0) : '—',
      t('last14Days'),
      'flow',
    ],
    [
      t('deliveryHealth'),
      health?.status
        ? healthStatus(t, language, health.status, 'healthWatch')
        : metrics
          ? t('healthHealthy')
          : '—',
      t('currentStatus'),
      'metrics',
    ],
  ] as const;
  function sectionState(path: string, ready: boolean, empty: string) {
    const retry = {
      [`/projects/${id}/metrics`]: metricsResult.refetch,
      [`/tasks?projectId=${id}`]: tasksResult.refetch,
      [`/sprints?projectId=${id}`]: sprintsResult.refetch,
      [`/projects/${id}/activity`]: activityResult.refetch,
    }[path];
    return failed.includes(path) ? (
      <p className="form-message error" role="alert">
        {t('sectionFailed')}{' '}
        <button
          type="button"
          className="text-button"
          onClick={() => void retry?.()}
        >
          {t('retrySection')}
        </button>
      </p>
    ) : (
      <p className="quiet-state" role={ready ? undefined : 'status'}>
        {ready ? empty : t('loading')}
      </p>
    );
  }
  return (
    <section className="page dashboard-page">
      <PageHeader
        guide="overview"
        eyebrow={t('projectOverview')}
        title={project.name}
        description={project.description || t('teamNextSteps')}
        action={
          <button type="button" className="primary-action" onClick={onNewTask}>
            <InterfaceIcon name="plus" size={16} />
            {t('newTask')}
          </button>
        }
      />
      {intro}
      {failed.includes(`/projects/${id}/metrics`) &&
        sectionState(`/projects/${id}/metrics`, false, '')}
      <div className="overview-grid">
        {cards.map(([label, value, detail, view], index) => (
          <article key={label}>
            {/* The whole card leads to the view behind the number. */}
            <Link className="stat-link" to={`/${view}`}>
              <div>
                <span>{label}</span>
                <span className="stat-icon">
                  <InterfaceIcon name={index === 1 ? 'overview' : view} />
                </span>
              </div>
              <strong>{value}</strong>
              <small>{detail}</small>
            </Link>
          </article>
        ))}
      </div>
      <div className="dashboard-layout">
        <section className="dashboard-work surface">
          <header className="section-heading">
            <div>
              <span className="eyebrow">{t('nextSteps')}</span>
              <h2>{t('workInMotion')}</h2>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('tasks')}
            >
              {t('openBoard')} ↗
            </button>
          </header>
          {work?.length ? (
            <div className="dashboard-task-list">
              {work.map((task) => (
                <Link
                  key={task.id}
                  to={
                    task.key
                      ? `/tasks?task=${encodeURIComponent(task.key)}&open=1`
                      : '/tasks'
                  }
                >
                  <span
                    className={
                      'task-state-dot state-' +
                      task.status.replaceAll(' ', '-').toLowerCase()
                    }
                  />
                  <span>
                    <strong>{task.title}</strong>
                    <small>
                      {task.assigneeEmail
                        ? nameOf(task.assigneeEmail)
                        : t('unassigned')}
                    </small>
                  </span>
                  <span className="status-badge">
                    {boardStatus(t, task.status)}
                  </span>
                </Link>
              ))}
            </div>
          ) : (
            sectionState(`/tasks?projectId=${id}`, !!tasks, t('noOpenTasks'))
          )}
        </section>
        <section className="dashboard-sprint surface">
          <header className="section-heading">
            <div>
              <span className="eyebrow">{t('teamFocus')}</span>
              <h2>{t('activeSprint')}</h2>
            </div>
            <InterfaceIcon name="sprints" />
          </header>
          {activeSprint ? (
            <>
              <span className="status-badge">{t('activeBadge')}</span>
              <h3>{activeSprint.name}</h3>
              <p>{activeSprint.goal || t('addSprintGoal')}</p>
              <div className="sprint-summary-foot">
                <strong>
                  {activeSprint.totalStoryPoints}{' '}
                  <small>{t('plannedPoints')}</small>
                </strong>
                <span>
                  {activeSprint.endDate
                    ? t('until', { date: activeSprint.endDate })
                    : '—'}
                </span>
              </div>
            </>
          ) : (
            sectionState(
              `/sprints?projectId=${id}`,
              !!sprints,
              t('noActiveSprint'),
            )
          )}
          <button
            type="button"
            className="secondary-action"
            onClick={() => onNavigate('sprints')}
          >
            {t('viewSprints')} ↗
          </button>
        </section>
        <section className="dashboard-activity surface">
          <header className="section-heading">
            <div>
              <span className="eyebrow">{t('latestActivity')}</span>
              <h2>{t('fromTheTeam')}</h2>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => onNavigate('updates')}
            >
              {t('viewHistory')} ↗
            </button>
          </header>
          {recent?.length ? (
            <div className="dashboard-event-list">
              {recent.map((item) => (
                <article key={item.id}>
                  <span className="event-dot" />
                  <div>
                    <strong>{activitySummary(item, language)}</strong>
                    <small>
                      {nameOf(item.actorEmail)} ·{' '}
                      {format.dateTime(item.createdAt)}
                    </small>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            sectionState(
              `/projects/${id}/activity`,
              !!activity,
              t('noActivity'),
            )
          )}
        </section>
      </div>
    </section>
  );
}
