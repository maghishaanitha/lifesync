import { useId, useRef, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { LIMITS } from '../../lib/constants';
import {
  formatMonthDay,
  getWeekdayLong,
  isValidTime,
  toDateKey,
} from '../../lib/dates';
import { Dialog } from '../ui/Dialog';

/**
 * Add or edit a task. In edit mode, Delete lives here in the footer and asks
 * for confirmation through the parent instead of deleting on the spot.
 */
export function TaskDialog({
  mode,
  task,
  initialDayKey,
  weekDays,
  onSave,
  onRequestDelete,
  onClose,
}) {
  const formId = useId();
  const titleRef = useRef(null);
  const timeRef = useRef(null);
  const dayKeys = weekDays.map(toDateKey);
  const fallbackDay = dayKeys.includes(initialDayKey) ? initialDayKey : dayKeys[0];

  const [title, setTitle] = useState(task?.title ?? '');
  const [dayKey, setDayKey] = useState(
    task && dayKeys.includes(task.day) ? task.day : fallbackDay,
  );
  const [time, setTime] = useState(task?.time ?? '');
  const [errors, setErrors] = useState({});
  const isEdit = mode === 'edit';

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    const trimmedTitle = title.trim();
    const trimmedTime = time.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Give your task a short name.';
    }
    if (trimmedTime && !isValidTime(trimmedTime)) {
      nextErrors.time = 'Enter a valid time, like 09:30, or leave it empty.';
    }
    if (!dayKeys.includes(dayKey)) {
      nextErrors.day = 'Choose a day in this week.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.title) titleRef.current?.focus();
      else if (nextErrors.time) timeRef.current?.focus();
      return;
    }

    onSave({ title: trimmedTitle, dayKey, time: trimmedTime });
  };

  return (
    <Dialog
      title={isEdit ? 'Edit task' : 'Add task'}
      description={
        isEdit
          ? 'Change the name, move it to another day, or set a time.'
          : 'A small, specific task is easier to finish than a vague one.'
      }
      onClose={onClose}
      size="md"
      footer={
        <>
          {isEdit && task ? (
            <button
              type="button"
              className="btn btn--danger dialog__foot-start"
              onClick={() => onRequestDelete(task)}
            >
              <Trash2 className="icon" aria-hidden="true" />
              Delete task
            </button>
          ) : null}
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={formId} className="btn btn--primary">
            {isEdit ? 'Save changes' : 'Add task'}
          </button>
        </>
      }
    >
      <form id={formId} className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label htmlFor="task-title" className="field__label">
            <span>Task</span>
            <span className="field__optional">
              {title.length}/{LIMITS.taskTitle.max}
            </span>
          </label>
          <input
            ref={titleRef}
            id="task-title"
            className="field__control"
            type="text"
            autoComplete="off"
            maxLength={LIMITS.taskTitle.max}
            placeholder="e.g. Walk for 20 minutes"
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              if (errors.title) setErrors((current) => ({ ...current, title: '' }));
            }}
            aria-invalid={errors.title ? 'true' : undefined}
            aria-describedby={errors.title ? 'task-title-error' : 'task-title-hint'}
            data-autofocus
          />
          {errors.title ? (
            <p id="task-title-error" className="field__error" role="alert">
              {errors.title}
            </p>
          ) : (
            <p id="task-title-hint" className="field__hint">
              Keep it small enough to finish.
            </p>
          )}
        </div>

        <div className="form-row form-row--2">
          <div className="field">
            <label htmlFor="task-day" className="field__label">
              <span>Day</span>
            </label>
            <select
              id="task-day"
              className="field__control"
              value={dayKey}
              onChange={(event) => {
                setDayKey(event.target.value);
                if (errors.day) setErrors((current) => ({ ...current, day: '' }));
              }}
              aria-invalid={errors.day ? 'true' : undefined}
              aria-describedby={errors.day ? 'task-day-error' : undefined}
            >
              {weekDays.map((date) => {
                const key = toDateKey(date);
                return (
                  <option key={key} value={key}>
                    {getWeekdayLong(date)}, {formatMonthDay(date)}
                  </option>
                );
              })}
            </select>
            {errors.day ? (
              <p id="task-day-error" className="field__error" role="alert">
                {errors.day}
              </p>
            ) : null}
          </div>

          <div className="field">
            <label htmlFor="task-time" className="field__label">
              <span>Time</span>
              <span className="field__optional">Optional</span>
            </label>
            <input
              ref={timeRef}
              id="task-time"
              className="field__control"
              type="time"
              value={time}
              onChange={(event) => {
                setTime(event.target.value);
                if (errors.time) setErrors((current) => ({ ...current, time: '' }));
              }}
              aria-invalid={errors.time ? 'true' : undefined}
              aria-describedby={errors.time ? 'task-time-error' : 'task-time-hint'}
            />
            {errors.time ? (
              <p id="task-time-error" className="field__error" role="alert">
                {errors.time}
              </p>
            ) : (
              <p id="task-time-hint" className="field__hint">
                Timed tasks sort to the top of their day.
              </p>
            )}
          </div>
        </div>
      </form>
    </Dialog>
  );
}
