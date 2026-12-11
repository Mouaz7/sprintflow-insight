import { lazy, Suspense, useState } from 'react';
import type { Task } from '../../api/contracts';
import { useLanguage, useT } from '../../shared/i18n/LanguageProvider';
import { Avatar } from '../../shared/ui/Identity';
import { Drawer } from '../../shared/ui/ui';
import { TaskAttachments } from './TaskAttachments';
import { memberName, shortDate, isOverdue } from './TaskCard';
import { TaskMetadata } from './TaskCollaboration';
import { tasksText } from './i18n';
import type { UseTaskBoardState } from './useTaskBoard';

const TaskGithubLinks = lazy(() => import('./TaskGithubLinks'));

function GithubLinksPanel({ task }: { task: Task }) {
  const t = useT(tasksText);
  const [open, setOpen] = useState(false);
  return (
    <details
      className="task-attachments"
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>{t('githubLinks')}</summary>
      {open && (
        <Suspense>
          <TaskGithubLinks projectId={task.projectId} taskId={task.id} />
        </Suspense>
      )}
    </details>
  );
}

/**
 * Everything about one task: facts, status, actions, labels, checklist,
 * attachments and GitHub links. Actions that open their own panel close
 * this one first, so only one dialog is open at a time.
 */
export function TaskDetail({
  task,
  controller,
  onClose,
  onRisk,
  onSharedText,
  onCustomFields,
}: {
  task: Task;
  controller: UseTaskBoardState;
  onClose: () => void;
  onRisk?: ((task: Task) => void) | undefined;
  onSharedText?: ((task: Task) => void) | undefined;
  onCustomFields?: ((task: Task) => void) | undefined;
}) {
  const t = useT(tasksText);
  const { language } = useLanguage();
  const {
    columns,
    labels,
    members,
    sprints,
    busyTasks,
    canWrite,
    dependencyBlocked,
    updateTask,
    editTask,
    toggleBlocked,
    deleteTask,
    setDiscussion,
  } = controller;
  const busy = busyTasks.has(task.id);
  const editable = canWrite && !busy;
  const sprint = sprints.find((item) => item.id === task.sprintId);
  const today = new Date().toISOString().slice(0, 10);
  const activeSprint = sprints.find(
    (item) => item.status === 'Active' && item.endDate && item.endDate >= today,
  );
  const showRisk =
    onRisk &&
    activeSprint &&
    task.sprintId === activeSprint.id &&
    task.status !== 'Done';
  const handOff = (action: () => void) => () => {
    onClose();
    action();
  };
  return (
    <Drawer title={task.title} onClose={onClose} busy={busy}>
      <div className="task-detail" aria-busy={busy}>
        {task.key && <p className="task-key">{task.key}</p>}
        {dependencyBlocked.has(task.id) && (
          <p className="blocked-label">{t('dependencyBlocked')}</p>
        )}
        {task.blocked && (
          <p className="blocked-label">
            {t('blockedLabel')}
            {task.blockReason ? ` · ${task.blockReason}` : ''}
          </p>
        )}
        <dl className="task-detail-facts">
          <div>
            <dt>{t('detailAssignee')}</dt>
            <dd>
              {task.assigneeEmail ? (
                <Avatar
                  size="sm"
                  showName
                  name={memberName(members, task.assigneeEmail)}
                  email={task.assigneeEmail}
                />
              ) : (
                t('unassigned')
              )}
            </dd>
          </div>
          <div>
            <dt>{t('detailPoints')}</dt>
            <dd>{task.storyPoints}</dd>
          </div>
          <div>
            <dt>{t('detailDue')}</dt>
            <dd className={isOverdue(task) ? 'is-overdue' : undefined}>
              {task.dueAt ? shortDate(task.dueAt, language) : t('noDue')}
            </dd>
          </div>
          <div>
            <dt>{t('detailSprint')}</dt>
            <dd>{sprint?.name ?? t('noSprint')}</dd>
          </div>
        </dl>
        {task.description && (
          <p className="task-detail-description">{task.description}</p>
        )}
        <label className="task-status-control">
          {t('moveTo')}
          <select
            aria-label={t('moveTo')}
            disabled={!editable}
            value={task.status}
            onChange={(event) =>
              void updateTask(task, {
                status: event.target.value as Task['status'],
              })
            }
          >
            {columns.map((item) => (
              <option key={item} value={item}>
                {labels[item]}
              </option>
            ))}
          </select>
        </label>
        <div
          className="card-actions"
          role="group"
          aria-label={t('taskActions')}
        >
          <button
            type="button"
            className="secondary-action"
            disabled={!editable}
            onClick={handOff(() => editTask(task))}
          >
            {t('edit')}
          </button>
          <button
            type="button"
            className="secondary-action"
            onClick={handOff(() => setDiscussion(task))}
          >
            {t('comments')}
          </button>
          <button
            type="button"
            className="secondary-action"
            disabled={!editable}
            onClick={
              task.blocked
                ? () => void toggleBlocked(task)
                : handOff(() => void toggleBlocked(task))
            }
          >
            {task.blocked ? t('unblock') : t('block')}
          </button>
          {onSharedText && (
            <button
              type="button"
              className="secondary-action"
              onClick={handOff(() => onSharedText(task))}
            >
              {t('sharedDescription')}
            </button>
          )}
          {onCustomFields && (
            <button
              type="button"
              className="secondary-action"
              onClick={handOff(() => onCustomFields(task))}
            >
              {t('customFields')}
            </button>
          )}
          {showRisk && (
            <button
              type="button"
              className="secondary-action"
              onClick={handOff(() => onRisk(task))}
            >
              {t('lateRisk')}
            </button>
          )}
          <button
            type="button"
            className="secondary-action danger-action"
            disabled={!editable}
            onClick={() => void deleteTask(task)}
          >
            {t('delete')}
          </button>
        </div>
        <TaskMetadata
          task={task}
          editable={editable}
          onChange={(changes) => updateTask(task, changes)}
        />
        <TaskAttachments taskId={task.id} />
        <GithubLinksPanel task={task} />
      </div>
    </Drawer>
  );
}
