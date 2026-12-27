import { Brain, Zap } from 'lucide-react';
import { ENERGY_LABELS, FOCUS_LABELS } from '../../lib/constants';

const RATINGS = [1, 2, 3, 4, 5];

function RatingGroup({ name, title, icon: Icon, tone, labels, value, dateKey, onChange }) {
  const groupName = `${name}-${dateKey}`;
  const selectedLabel = value === null ? null : labels[value];

  return (
    <fieldset
      className="min-w-0"
      style={{
        '--nv-choice-strong': `var(--nv-color-${tone}-deep)`,
        '--nv-choice-tint': `var(--nv-color-${tone}-tint)`,
      }}
    >
      <legend className="sr-only">
        {title} today, from 1 {labels[1].toLowerCase()} to 5 {labels[5].toLowerCase()}
      </legend>

      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="icon-tile icon-tile--sm"
            style={{
              '--nv-tile-bg': `var(--nv-color-${tone}-tint)`,
              '--nv-tile-fg': `var(--nv-color-${tone}-deep)`,
            }}
            aria-hidden="true"
          >
            <Icon className="icon" />
          </span>
          <span className="font-display text-lg font-bold leading-tight text-ink">{title}</span>
        </div>
        {selectedLabel ? (
          <span className={`tag tag--${tone}`}>{selectedLabel}</span>
        ) : (
          <span className="text-xs text-ink-muted">Not rated yet</span>
        )}
      </div>

      <div className="rating-scale mt-3">
        {RATINGS.map((rating) => (
          <label key={rating} className="rating-option">
            <input
              type="radio"
              name={groupName}
              value={rating}
              checked={value === rating}
              onChange={() => onChange(rating)}
              className="sr-only rating-option__input"
            />
            <span className="rating-option__face">{rating}</span>
          </label>
        ))}
      </div>

      <div className="mt-2 flex items-center justify-between gap-2 text-2xs text-ink-muted" aria-hidden="true">
        <span>{labels[1]}</span>
        <span>{labels[5]}</span>
      </div>
    </fieldset>
  );
}

export function EnergyFocusCard({ dateKey, energy, focus, onEnergyChange, onFocusChange }) {
  return (
    <section
      id="energy-focus"
      className="card flex h-full flex-col p-5 md:p-6"
      aria-labelledby="energy-focus-heading"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className="icon-tile"
          style={{
            '--nv-tile-bg': 'var(--nv-color-energy-tint)',
            '--nv-tile-fg': 'var(--nv-color-energy-deep)',
          }}
          aria-hidden="true"
        >
          <Zap className="icon" />
        </span>
        <div className="min-w-0">
          <h2 id="energy-focus-heading" className="panel-title">
            Energy &amp; focus
          </h2>
          <p className="panel-kicker mt-0.5">How are you feeling and how clear is your mind?</p>
        </div>
      </div>

      <div className="mt-6 grid flex-1 content-center gap-6 md:grid-cols-2 md:gap-8">
        <RatingGroup
          name="energy"
          title="Energy"
          icon={Zap}
          tone="energy"
          labels={ENERGY_LABELS}
          value={energy}
          dateKey={dateKey}
          onChange={onEnergyChange}
        />
        <RatingGroup
          name="focus"
          title="Focus"
          icon={Brain}
          tone="iris"
          labels={FOCUS_LABELS}
          value={focus}
          dateKey={dateKey}
          onChange={onFocusChange}
        />
      </div>
    </section>
  );
}
