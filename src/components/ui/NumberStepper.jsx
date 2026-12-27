import { Minus, Plus } from 'lucide-react';

/**
 * A native number input flanked by step buttons. The parent keeps the raw
 * string so the field can be cleared while typing and validated on submit.
 */
export function NumberStepper({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  describedBy,
  autoFocus = false,
  invalid = false,
}) {
  const parsed = Number.parseInt(value, 10);
  const current = Number.isFinite(parsed) ? parsed : min;

  const stepBy = (delta) => {
    const next = Math.min(max, Math.max(min, current + delta));
    onChange(String(next));
  };

  return (
    <div className="stepper">
      <button
        type="button"
        className="stepper__btn"
        aria-label={`Decrease ${label}`}
        onClick={() => stepBy(-step)}
        disabled={Number.isFinite(parsed) && parsed <= min}
      >
        <Minus className="icon icon--sm" aria-hidden="true" />
      </button>
      <input
        id={id}
        className="stepper__input"
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        aria-describedby={describedBy}
        aria-invalid={invalid || undefined}
        data-autofocus={autoFocus ? '' : undefined}
      />
      <button
        type="button"
        className="stepper__btn"
        aria-label={`Increase ${label}`}
        onClick={() => stepBy(step)}
        disabled={Number.isFinite(parsed) && parsed >= max}
      >
        <Plus className="icon icon--sm" aria-hidden="true" />
      </button>
    </div>
  );
}
