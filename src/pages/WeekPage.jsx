import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { usePlanner } from '../context/PlannerContext';
import { useToast } from '../context/ToastContext';
import { useToday } from '../hooks/useToday';
import { usePageTitle } from '../hooks/usePageTitle';
import {
  addDays,
  formatWeekRange,
  getWeekDays,
  getWeekKey,
  getWeekKeyFromParam,
  getWeekdayLong,
  parseDateKey,
  toDateKey,
} from '../lib/dates';
import {
  getTasksForWeek,
  getWeekProgress,
  groupTasksByDay,
} from '../lib/planner';
import { PageHeading } from '../components/ui/PageHeading';
import { ProgressBar } from '../components/ui/ProgressBar';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { DayColumn } from '../components/week/DayColumn';
import { TaskDialog } from '../components/week/TaskDialog';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function focusTaskBody(taskId) {
  const target = Array.from(document.querySelectorAll('[data-task-key]')).find(
    (element) => element.dataset.taskKey === taskId,
  );
  if (target instanceof HTMLElement) target.focus({ preventScroll: true });
}

export function WeekPage() {
  usePageTitle('My Week');
  const today = useToday();
  const todayKey = toDateKey(today);
  const currentWeekKey = getWeekKey(today);

  const [searchParams, setSearchParams] = useSearchParams();
  const rawWeek = searchParams.get('week');
  const parsedWeek = getWeekKeyFromParam(rawWeek);
  const weekKey = parsedWeek ?? currentWeekKey;

  // A malformed or mid-week date in the URL is quietly corrected to Monday.
  useEffect(() => {
    if (rawWeek !== null && rawWeek !== weekKey) {
      setSearchParams({ week: weekKey }, { replace: true });
    }
  }, [rawWeek, weekKey, setSearchParams]);

  const { state, addTask, updateTask, toggleTask, deleteTask } = usePlanner();
  const { notify } = useToast();

  const [addDayKey, setAddDayKey] = useState(null);
  const [editingTask, setEditingTask] = useState(null);
  const [pendingDelete, setPendingDelete] = useState(null);

  const monday = useMemo(() => parseDateKey(weekKey), [weekKey]);
  const weekDays = useMemo(() => (monday ? getWeekDays(monday) : []), [monday]);
  const dayKeys = useMemo(() => weekDays.map(toDateKey), [weekDays]);

  const tasks = useMemo(() => getTasksForWeek(state, weekKey), [state, weekKey]);
  const tasksByDay = useMemo(
    () => groupTasksByDay(tasks, weekDays),
    [tasks, weekDays],
  );
  const progress = useMemo(() => getWeekProgress(state, weekKey), [state, weekKey]);

  const isCurrentWeek = weekKey === currentWeekKey;
  const includeToday = dayKeys.includes(todayKey);

  const goToWeek = (targetKey) => {
    if (targetKey === currentWeekKey) setSearchParams({});
    else setSearchParams({ week: targetKey });
  };

  const stepWeek = (direction) => {
    if (!monday) return;
    goToWeek(toDateKey(addDays(monday, direction * 7)));
  };

  const scrollToDay = (dateKey) => {
    const target = document.getElementById(`day-${dateKey}`);
    if (!target) return;
    target.scrollIntoView({
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  const openAdd = (dayKey) => {
    setEditingTask(null);
    setAddDayKey(dayKey ?? (includeToday ? todayKey : dayKeys[0]));
  };

  const openEdit = (task) => {
    setAddDayKey(null);
    setEditingTask(task);
  };

  const closeDialogs = () => {
    setAddDayKey(null);
    setEditingTask(null);
  };

  const handleSave = ({ title, dayKey, time }) => {
    if (editingTask) {
      const taskId = editingTask.id;
      updateTask(weekKey, taskId, { title, day: dayKey, time });
      setEditingTask(null);
      notify('Task updated.');
      // Keep keyboard focus on the task even if it moved to another day.
      requestAnimationFrame(() => focusTaskBody(taskId));
      return;
    }

    addTask({ weekKey, dayKey, title, time });
    setAddDayKey(null);
    const date = parseDateKey(dayKey);
    notify(`Task added to ${date ? getWeekdayLong(date) : 'your week'}.`);
  };

  const handleRequestDelete = (task) => {
    setEditingTask(null);
    setAddDayKey(null);
    setPendingDelete({ kind: 'task', task });
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const { task } = pendingDelete;
    deleteTask(weekKey, task.id);
    setPendingDelete(null);
    notify('Task deleted.');
    requestAnimationFrame(() => {
      const addButton = document.querySelector(`#day-${task.day} .task-add`);
      if (addButton instanceof HTMLElement) addButton.focus({ preventScroll: true });
    });
  };

  const dialogWeekDays = weekDays;

  return (
    <div className="flex flex-col gap-6 md:gap-8">
      <PageHeading
        title="My Week"
        description="Map out Monday to Sunday and tick things off as the days unfold. Every task belongs to its own day."
      >
        <button
          type="button"
          className="btn btn--secondary btn--icon"
          aria-label="Previous week"
          onClick={() => stepWeek(-1)}
        >
          <ChevronLeft className="icon" aria-hidden="true" />
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          onClick={() => goToWeek(currentWeekKey)}
          disabled={isCurrentWeek}
        >
          This week
        </button>
        <button
          type="button"
          className="btn btn--secondary btn--icon"
          aria-label="Next week"
          onClick={() => stepWeek(1)}
        >
          <ChevronRight className="icon" aria-hidden="true" />
        </button>
        <button type="button" className="btn btn--primary" onClick={() => openAdd()}>
          <Plus className="icon" aria-hidden="true" />
          Add task
        </button>
      </PageHeading>

      <section
        className="card flex flex-col gap-5 p-5 sm:flex-row sm:items-end sm:justify-between md:p-6"
        aria-labelledby="week-overview-heading"
      >
        <div className="min-w-0">
          <p className="panel-kicker">Week of</p>
          <h2 id="week-overview-heading" className="mt-1 text-2xl md:text-3xl">
            {monday ? formatWeekRange(monday) : ''}
          </h2>
          {isCurrentWeek ? (
            <p className="mt-2 text-sm text-ink-muted">
              This is the current week. Future days are open for planning.
            </p>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              You&apos;re viewing {weekKey < currentWeekKey ? 'an earlier' : 'an upcoming'} week.
            </p>
          )}
        </div>

        <div className="min-w-0 sm:w-64 md:w-72 sm:shrink-0">
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm font-medium text-ink-soft">
              {progress.total === 0
                ? 'No tasks planned yet'
                : `${progress.done} of ${progress.total} tasks done`}
            </p>
            <p className="font-display text-2xl font-bold leading-none text-ink">
              {progress.percent}%
            </p>
          </div>
          <ProgressBar
            value={progress.percent}
            label="Weekly task completion"
            color="var(--nv-color-ink)"
            className="mt-3"
          />
          <div className="mt-3 hidden gap-1 xl:grid xl:grid-cols-7">
            {progress.days.map((day) => {
              const date = parseDateKey(day.dateKey);
              const isToday = day.dateKey === todayKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  className="flex min-w-0 flex-col items-center gap-0.5 rounded-control px-1 py-1 text-2xs text-ink-muted transition-colors hover:bg-surface-soft hover:text-ink"
                  aria-label={`Jump to ${getWeekdayLong(date)}: ${day.done} of ${day.total} tasks done`}
                  onClick={() => scrollToDay(day.dateKey)}
                >
                  <span className={isToday ? 'font-semibold text-ink' : ''}>
                    {getWeekdayLong(date).slice(0, 1)}
                  </span>
                  <span
                    className="block h-1 w-full rounded-pill"
                    aria-hidden="true"
                    style={{
                      backgroundColor:
                        day.total > 0
                          ? day.done === day.total
                            ? 'var(--nv-color-leaf)'
                            : 'var(--nv-color-ink)'
                          : 'var(--nv-color-surface-sunk)',
                    }}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-7 xl:gap-3">
        {weekDays.map((date) => {
          const key = toDateKey(date);
          return (
            <DayColumn
              key={key}
              date={date}
              dateKey={key}
              isToday={key === todayKey}
              tasks={tasksByDay[key] ?? []}
              onAddTask={openAdd}
              onToggleTask={(taskId) => toggleTask(weekKey, taskId)}
              onEditTask={openEdit}
            />
          );
        })}
      </div>

      {editingTask ? (
        <TaskDialog
          mode="edit"
          task={editingTask}
          weekDays={dialogWeekDays}
          onSave={handleSave}
          onRequestDelete={handleRequestDelete}
          onClose={closeDialogs}
        />
      ) : null}

      {addDayKey !== null ? (
        <TaskDialog
          mode="add"
          initialDayKey={addDayKey}
          weekDays={dialogWeekDays}
          onSave={handleSave}
          onClose={closeDialogs}
        />
      ) : null}

      {pendingDelete?.kind === 'task' ? (
        <ConfirmDialog
          title="Delete this task?"
          description="It will be removed from your week. This can't be undone."
          confirmLabel="Delete task"
          onConfirm={handleConfirmDelete}
          onClose={() => setPendingDelete(null)}
        >
          <div className="rounded-tile border border-line bg-surface-soft px-3 py-3">
            <p className="text-sm font-semibold leading-sm text-ink">
              {pendingDelete.task.title}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              {getWeekdayLong(parseDateKey(pendingDelete.task.day))}
            </p>
          </div>
        </ConfirmDialog>
      ) : null}
    </div>
  );
}
