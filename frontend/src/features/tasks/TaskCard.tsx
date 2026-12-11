import type { KeyboardEvent } from 'react';
import type { ProjectMember, Task } from '../../api/contracts';
import { useLanguage, useT } from '../../shared/i18n/LanguageProvider';
import { Avatar } from '../../shared/ui/Identity';
import { tasksText } from './i18n';

const SHOWN_LABELS = 3;

export function isOverdue(task: Task, now = new Date()): boolean {
  return !!task.dueAt && new Date(task.dueAt) < now && task.status !== 'Done';
}

export function memberName(
  members: readonly ProjectMember[],
  email: string | undefined,
): string | null {
  if (!email) return null;
  const member = members.find(
    (item) => item.email.toLowerCase() === email.toLowerCase(),
  );
  return member?.displayName?.trim() || null;
}

export function shortDate(value: string, language: string): string {
  return new Intl.DateTimeFormat(language === 'SV' ? 'sv-SE' : 'en-GB', {
    day: 'numeric',
    month: 'short',
  }).format(new Date(value));
}

/**
 * A calm card: key, title, who, size, when and labels. Everything else lives
 * in the detail panel that the title button opens.
 */
export function TaskCard({
  task,
  members,
  busy,
  draggable,
  dependencyBlocked,
  hintId,
  onOpen,
  onStep,
  onDragStart,
  onDragEnd,
}: {
  task: Task;
  members: readonly ProjectMember[];
  busy: boolean;
  draggable: boolean;
  dependencyBlocked: boolean;
  hintId: string;
  onOpen: (task: Task) => void;
  /** Moves the task one column left (-1) or right (1). */
  onStep: (task: Task, step: -1 | 1) => void;
  onDragStart: (task: Task) => void;
  onDragEnd: () => void;
}) {
  const t = useT(tasksText);
  const { language } = useLanguage();
  const overdue = isOverdue(task);
  const labels = task.labels ?? [];
  function keydown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    onStep(task, event.key === 'ArrowLeft' ? -1 : 1);
  }
  return (
    <article
      aria-busy={busy}
      data-task-id={task.id}
      draggable={draggable}
      onDragStart={() => onDragStart(task)}
      onDragEnd={onDragEnd}
      className={[
        'task-card',
        task.blocked || dependencyBlocked ? 'is-blocked' : '',
        overdue ? 'is-overdue' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <button
        type="button"
        className="task-card-open"
        aria-describedby={hintId}
        onClick={() => onOpen(task)}
        onKeyDown={keydown}
      >
        {task.key && <small className="task-key">{task.key}</small>}
        <strong>{task.title}</strong>
      </button>
      {dependencyBlocked && (
        <small className="blocked-label">{t('dependencyBlocked')}</small>
      )}
      {task.blocked && (
        <small className="blocked-label">
          {t('blockedLabel')}
          {task.blockReason ? ` · ${task.blockReason}` : ''}
        </small>
      )}
      {!!labels.length && (
        <div className="task-labels" aria-label={t('labels')}>
          {labels.slice(0, SHOWN_LABELS).map((label) => (
            <span className="status-badge" key={label}>
              {label}
            </span>
          ))}
          {labels.length > SHOWN_LABELS && (
            <span className="status-badge">
              {t('moreLabels', { count: labels.length - SHOWN_LABELS })}
            </span>
          )}
        </div>
      )}
      <div className="task-card-meta">
        {task.assigneeEmail ? (
          <Avatar
            size="sm"
            name={memberName(members, task.assigneeEmail)}
            email={task.assigneeEmail}
          />
        ) : (
          <span className="task-card-unassigned">{t('unassigned')}</span>
        )}
        <span>
          {task.storyPoints} {t('points')}
        </span>
        {task.dueAt && (
          <span
            className={overdue ? 'task-card-due is-overdue' : 'task-card-due'}
          >
            {t('dueOn', { date: shortDate(task.dueAt, language) })}
          </span>
        )}
      </div>
    </article>
  );
}
