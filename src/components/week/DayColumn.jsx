import { Check, Clock, Plus } from 'lucide-react';
import { formatMonthDay, formatTime, getWeekdayLong } from '../../lib/dates';
import { ProgressBar } from '../ui/ProgressBar';

/**
 * One day of the week: a header with progress, the task list, and a quiet
 * add button. Checking a task toggles it; the title opens the edit dialog.
 */
export function DayColumn({ date, dateKey, isToday, tasks, onAddTask, onToggleTask, onEditTask }) {
  const total = tasks.length;
  const done = tasks.filter((task) => task.done).length;
  const percent = total > 0 ? Math.round((done / total) * 100) : 0;
  const allDone = total > 0 && done === total;
  const longDay = getWeekdayLong(date);
  const headingId = `day-heading-${dateKey}`;

  return (
    <section
      id={`day-${dateKey}`}
      className={`day-column card${isToday ? ' day-column--today' : ''}`}
      aria-labelledby={headingId}
    >
      <header className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <div className="min-w-0">
          <h2 id={headingId} className="font-display text-lg font-bold leading-tight text-ink">
            {longDay}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">{formatMonthDay(date)}</p>
        </div>
        {isToday ? <span className="tag tag--sun">Today</span> : null}
      </header>

      <div className="mt-3">
        <ProgressBar
          value={percent}
          label={`${longDay} task progress`}
          color={allDone ? 'var(--nv-color-leaf)' : 'var(--nv-color-ink)'}
          thin
        />
        <p className="mt-2 text-2xs font-medium text-ink-muted">
          {total === 0
            ? 'Nothing planned'
            : `${done} of ${total} task${total === 1 ? '' : 's'} done`}
        </p>
      </div>

      {total > 0 ? (
        <ul className="mt-2 flex flex-col gap-0.5">
          {tasks.map((task) => (
            <li key={task.id} className={`task-row${task.done ? ' task-row--done' : ''}`}>
              <button
                type="button"
                role="checkbox"
                aria-checked={task.done}
                className="task-check"
                aria-label={
                  task.done
                    ? `Mark “${task.title}” as not done`
                    : `Mark “${task.title}” as done`
                }
                onClick={() => onToggleTask(task.id)}
              >
                <Check className="task-check__icon" aria-hidden="true" />
              </button>
              <button
                type="button"
                className="task-body"
                data-task-key={task.id}
                aria-label={`Edit task: ${task.title}${task.time ? `, ${formatTime(task.time)}` : ''}`}
                onClick={() => onEditTask(task)}
              >
                <span className="task-title">{task.title}</span>
                {task.time ? (
                  <span className="task-meta">
                    <Clock className="icon icon--sm" aria-hidden="true" />
                    {formatTime(task.time)}
                  </span>
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 rounded-tile border border-dashed border-line-strong px-3 py-3 text-center text-xs leading-xs text-ink-muted">
          A clear page. Add something small to aim for.
        </p>
      )}

      <button type="button" className="task-add mt-3" onClick={() => onAddTask(dateKey)}>
        <Plus className="icon icon--sm" aria-hidden="true" />
        Add task<span className="sr-only"> to {longDay}</span>
      </button>
    </section>
  );
}
