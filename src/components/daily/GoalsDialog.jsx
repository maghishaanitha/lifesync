import { useId, useRef, useState } from 'react';
import { LIMITS } from '../../lib/constants';
import { Dialog } from '../ui/Dialog';
import { NumberStepper } from '../ui/NumberStepper';

const GOAL_FIELDS = [
  {
    key: 'readingGoal',
    label: 'Reading goal',
    suffix: 'pages per day',
    hint: `Between ${LIMITS.readingGoal.min} and ${LIMITS.readingGoal.max} pages.`,
    min: LIMITS.readingGoal.min,
    max: LIMITS.readingGoal.max,
    step: 5,
  },
  {
    key: 'waterGoal',
    label: 'Water goal',
    suffix: 'glasses per day',
    hint: `Between ${LIMITS.waterGoal.min} and ${LIMITS.waterGoal.max} glasses. Each glass is 250 ml.`,
    min: LIMITS.waterGoal.min,
    max: LIMITS.waterGoal.max,
    step: 1,
  },
  {
    key: 'workoutGoal',
    label: 'Workout goal',
    suffix: 'workouts per week',
    hint: `Between ${LIMITS.workoutGoal.min} and ${LIMITS.workoutGoal.max} workouts each week.`,
    min: LIMITS.workoutGoal.min,
    max: LIMITS.workoutGoal.max,
    step: 1,
  },
];

function validateGoal(field, rawValue) {
  const trimmed = String(rawValue).trim();
  if (!/^\d+$/.test(trimmed)) {
    return `Enter a whole number from ${field.min} to ${field.max}.`;
  }
  const numeric = Number(trimmed);
  if (numeric < field.min || numeric > field.max) {
    return `Enter a whole number from ${field.min} to ${field.max}.`;
  }
  return '';
}

export function GoalsDialog({ settings, onSave, onClose }) {
  const formId = useId();
  const formRef = useRef(null);
  const [values, setValues] = useState({
    readingGoal: String(settings.readingGoal),
    waterGoal: String(settings.waterGoal),
    workoutGoal: String(settings.workoutGoal),
  });
  const [errors, setErrors] = useState({});

  const setField = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => (current[key] ? { ...current, [key]: '' } : current));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextErrors = {};
    const nextSettings = {};

    for (const field of GOAL_FIELDS) {
      const message = validateGoal(field, values[field.key]);
      if (message) nextErrors[field.key] = message;
      else nextSettings[field.key] = Number(String(values[field.key]).trim());
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const firstInvalid = GOAL_FIELDS.find((field) => nextErrors[field.key]);
      const input = formRef.current?.querySelector(`#goal-${firstInvalid.key}`);
      if (input instanceof HTMLElement) input.focus();
      return;
    }

    onSave(nextSettings);
  };

  return (
    <Dialog
      title="Daily goals"
      description="Set targets that fit your routine. They apply to every new day and update your progress right away."
      onClose={onClose}
      size="md"
      footer={
        <>
          <button type="button" className="btn btn--secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={formId} className="btn btn--primary">
            Save goals
          </button>
        </>
      }
    >
      <form id={formId} ref={formRef} className="form-stack" onSubmit={handleSubmit} noValidate>
        {GOAL_FIELDS.map((field, index) => {
          const inputId = `goal-${field.key}`;
          const hintId = `${inputId}-hint`;
          const errorId = `${inputId}-error`;
          const error = errors[field.key];
          return (
            <div className="field" key={field.key}>
              <label htmlFor={inputId} className="field__label">
                <span>{field.label}</span>
                <span className="field__optional">{field.suffix}</span>
              </label>
              <NumberStepper
                id={inputId}
                label={field.label.toLowerCase()}
                value={values[field.key]}
                onChange={(value) => setField(field.key, value)}
                min={field.min}
                max={field.max}
                step={field.step}
                describedBy={error ? `${hintId} ${errorId}` : hintId}
                autoFocus={index === 0}
                invalid={Boolean(error)}
              />
              <p id={hintId} className="field__hint">
                {field.hint}
              </p>
              {error ? (
                <p id={errorId} className="field__error" role="alert">
                  {error}
                </p>
              ) : null}
            </div>
          );
        })}
      </form>
    </Dialog>
  );
}
