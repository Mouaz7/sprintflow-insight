import { Fragment, useId, useState } from 'react';
import type { Task } from '../../api/contracts';
import { VirtualList, VIRTUALIZE_AFTER } from '../../shared/ui/VirtualList';
import { TaskCard } from './TaskCard';
import type { UseTaskBoardState } from './useTaskBoard';

export function Board({
  controller,
  onOpen,
}: {
  controller: UseTaskBoardState;
  onOpen: (task: Task) => void;
}) {
  const {
    columns,
    tasks,
    dependencyBlocked,
    wipLimits,
    draggedTaskId,
    updateTask,
    setDraggedTaskId,
    labels,
    filtered,
    exportQuery,
    busyTasks,
    canWrite,
    members,
    t,
  } = controller;
  const hintId = useId();
  const [announcement, setAnnouncement] = useState('');
  const [dropTarget, setDropTarget] = useState<Task['status']>();

  async function move(task: Task, column: Task['status'], refocus: boolean) {
    if (task.status === column) return;
    if (!(await updateTask(task, { status: column }))) return;
    setAnnouncement(
      t('movedTo', { title: task.title, column: labels[column] }),
    );
    if (refocus)
      // The card remounts in its new column; keep the keyboard on it.
      requestAnimationFrame(() =>
        document
          .querySelector<HTMLElement>(
            `[data-task-id="${task.id}"] .task-card-open`,
          )
          ?.focus(),
      );
  }
  function step(task: Task, direction: -1 | 1) {
    if (!canWrite || busyTasks.has(task.id)) return;
    const next = columns[columns.indexOf(task.status) + direction];
    if (next) void move(task, next, true);
  }

  const renderWip = (column: Task['status']) => {
    const limit = wipLimits.find((row) => row.status === column)?.limit;
    if (limit == null) return null;
    const count = tasks.filter((task) => task.status === column).length;
    return (
      <span className={count > limit ? 'board-wip-over' : 'board-wip-count'}>
        {t('wipCount', { count, limit })}
        {count > limit ? ` · ${t('wipOver')}` : ''}
      </span>
    );
  };
  const renderCard = (task: Task) => (
    <TaskCard
      task={task}
      members={members}
      busy={busyTasks.has(task.id)}
      draggable={canWrite && !busyTasks.has(task.id)}
      dependencyBlocked={dependencyBlocked.has(task.id)}
      hintId={hintId}
      onOpen={onOpen}
      onStep={step}
      onDragStart={(item) => setDraggedTaskId(item.id)}
      onDragEnd={() => {
        setDraggedTaskId(undefined);
        setDropTarget(undefined);
      }}
    />
  );
  return (
    <>
      <p id={hintId} className="sr-only">
        {t('openTaskHint')}
      </p>
      <p className="sr-only" aria-live="polite">
        {announcement}
      </p>
      <div
        className="task-board"
        data-dragging={draggedTaskId === undefined ? undefined : true}
        data-show-matches={
          exportQuery && draggedTaskId === undefined ? true : undefined
        }
      >
        {columns.map((column) => {
          const items = filtered.filter((task) => task.status === column);
          const wip = renderWip(column);
          return (
            <section
              key={column}
              aria-labelledby={`${hintId}-${column}`}
              data-status={column}
              data-empty={!items.length && wip === null ? true : undefined}
              data-drop-target={dropTarget === column ? true : undefined}
              onDragOver={(event) => {
                event.preventDefault();
                if (dropTarget !== column) setDropTarget(column);
              }}
              onDragLeave={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node))
                  setDropTarget(undefined);
              }}
              onDrop={(event) => {
                event.preventDefault();
                const task = tasks.find((item) => item.id === draggedTaskId);
                if (task) void move(task, column, false);
                setDraggedTaskId(undefined);
                setDropTarget(undefined);
              }}
            >
              <header>
                <h2 id={`${hintId}-${column}`}>{labels[column]}</h2>
                {wip}
                <b aria-hidden="true">{items.length}</b>
                <span className="sr-only">
                  {t('columnCount', { count: items.length })}
                </span>
              </header>
              {items.length > VIRTUALIZE_AFTER ? (
                <VirtualList
                  items={items}
                  label={labels[column]}
                  estimateSize={140}
                  getKey={(task) => task.id}
                  renderItem={renderCard}
                />
              ) : (
                items.map((task) => (
                  <Fragment key={task.id}>{renderCard(task)}</Fragment>
                ))
              )}
              {!items.length && (
                <p className="empty-column">
                  {draggedTaskId === undefined ? t('noTasks') : t('dropHere')}
                </p>
              )}
            </section>
          );
        })}
      </div>
    </>
  );
}
