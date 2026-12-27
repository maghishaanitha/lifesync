import { Droplets, Minus, Plus } from 'lucide-react';
import { GLASS_ML, LIMITS } from '../../lib/constants';
import { ProgressBar } from '../ui/ProgressBar';

function formatLiters(glasses) {
  const liters = (glasses * GLASS_ML) / 1000;
  return `${Number(liters.toFixed(2))} L`;
}

export function WaterCard({ water, goal, onSetWater }) {
  const glassCount = Math.max(goal, water);
  const glasses = Array.from({ length: glassCount }, (_, index) => index + 1);
  const percent = Math.min(100, (water / goal) * 100);
  const met = water >= goal;
  const remaining = Math.max(0, goal - water);

  const statusText =
    water === 0
      ? 'Tap a glass or add one to begin.'
      : met
        ? water === goal
          ? 'Daily water goal reached.'
          : `Daily water goal reached, ${water - goal} glass${water - goal === 1 ? '' : 'es'} over.`
        : `${remaining} glass${remaining === 1 ? '' : 'es'} to go.`;

  return (
    <section id="water" className="card flex h-full flex-col p-5 md:p-6" aria-labelledby="water-heading">
      <div className="panel-head flex-wrap">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="icon-tile"
            style={{
              '--nv-tile-bg': 'var(--nv-color-water-tint)',
              '--nv-tile-fg': 'var(--nv-color-water-deep)',
            }}
            aria-hidden="true"
          >
            <Droplets className="icon" />
          </span>
          <div className="min-w-0">
            <h2 id="water-heading" className="panel-title">
              Water
            </h2>
            <p className="panel-kicker mt-0.5">250 ml per glass</p>
          </div>
        </div>
        <span className={`tag ${met ? 'tag--leaf' : 'tag--water'}`}>
          {met ? 'Goal reached' : `Goal ${goal}`}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-2">
        <p className="font-display text-4xl font-bold leading-none tracking-tight text-ink">
          {water}
          <span className="text-xl font-semibold tracking-normal text-ink-muted"> / {goal} glasses</span>
        </p>
        <p className="text-sm text-ink-muted">
          <span className="font-semibold text-water-deep">{formatLiters(water)}</span> of{' '}
          {formatLiters(goal)}
        </p>
      </div>

      <ProgressBar
        value={percent}
        label={`Water goal progress: ${water} of ${goal} glasses`}
        color="var(--nv-color-water)"
        className="mt-4"
      />

      <div className="glass-row mt-5" role="group" aria-label={`Glasses of water: ${water} logged`}>
        {glasses.map((glassNumber) => {
          const filled = glassNumber <= water;
          return (
            <button
              key={glassNumber}
              type="button"
              className="glass-button"
              aria-pressed={filled}
              aria-label={
                filled
                  ? `Glass ${glassNumber} is logged. Select to set water back to ${glassNumber - 1} glasses.`
                  : `Glass ${glassNumber} is not logged. Select to log water up to ${glassNumber} glasses.`
              }
              title={`Glass ${glassNumber}`}
              onClick={() => onSetWater(filled ? glassNumber - 1 : glassNumber)}
            >
              <span className="glass-button__fill" aria-hidden="true" />
            </button>
          );
        })}
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
        <p className="text-xs leading-xs text-ink-muted" aria-live="polite" aria-atomic="true">
          {statusText}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn--secondary btn--icon"
            aria-label="Remove one glass of water"
            onClick={() => onSetWater(water - 1)}
            disabled={water <= 0}
          >
            <Minus className="icon" aria-hidden="true" />
          </button>
          <button
            type="button"
            className="btn btn--secondary"
            onClick={() => onSetWater(water + 1)}
            disabled={water >= LIMITS.water.max}
          >
            <Plus className="icon" aria-hidden="true" />
            Add a glass
          </button>
        </div>
      </div>
    </section>
  );
}
