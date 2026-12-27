import { BookOpen, Plus } from 'lucide-react';
import { LIMITS } from '../../lib/constants';
import { ProgressBar } from '../ui/ProgressBar';

export function ReadingCard({ pages, goal, onPagesChange }) {
  const percent = Math.min(100, (pages / goal) * 100);
  const met = pages >= goal;
  const remaining = Math.max(0, goal - pages);

  const statusText =
    pages === 0
      ? 'Open a book and log your first pages.'
      : met
        ? pages === goal
          ? 'Daily reading goal reached.'
          : `Daily reading goal reached, ${pages - goal} page${pages - goal === 1 ? '' : 's'} over.`
        : `${remaining} page${remaining === 1 ? '' : 's'} to go.`;

  const handleInput = (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 6);
    if (digits === '') {
      onPagesChange(0);
      return;
    }
    onPagesChange(Math.min(LIMITS.reading.max, Number.parseInt(digits, 10)));
  };

  const addPages = (amount) => {
    onPagesChange(Math.min(LIMITS.reading.max, pages + amount));
  };

  return (
    <section
      id="reading"
      className="card flex h-full flex-col p-5 md:p-6"
      aria-labelledby="reading-heading"
    >
      <div className="panel-head flex-wrap">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="icon-tile"
            style={{
              '--nv-tile-bg': 'var(--nv-color-coral-tint)',
              '--nv-tile-fg': 'var(--nv-color-coral-deep)',
            }}
            aria-hidden="true"
          >
            <BookOpen className="icon" />
          </span>
          <div className="min-w-0">
            <h2 id="reading-heading" className="panel-title">
              Reading
            </h2>
            <p className="panel-kicker mt-0.5">Count every page you turn</p>
          </div>
        </div>
        <span className={`tag ${met ? 'tag--leaf' : 'tag--coral'}`}>
          {met ? 'Goal reached' : `Goal ${goal}`}
        </span>
      </div>

      <div className="mt-6">
        <label htmlFor="reading-pages" className="field__label">
          <span>Pages read today</span>
          <span className="field__optional">{Math.round(percent)}% of goal</span>
        </label>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
          <input
            id="reading-pages"
            className="reading-input"
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete="off"
            spellCheck={false}
            maxLength={6}
            placeholder="0"
            value={pages === 0 ? '' : String(pages)}
            onChange={handleInput}
            aria-describedby="reading-status"
          />
          <span className="font-display text-xl font-semibold leading-none text-ink-muted">
            / {goal} pages
          </span>
        </div>
      </div>

      <ProgressBar
        value={percent}
        label={`Reading goal progress: ${pages} of ${goal} pages`}
        color="var(--nv-color-coral)"
        className="mt-5"
      />

      <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-6">
        <p id="reading-status" className="text-xs leading-xs text-ink-muted">
          {statusText}
        </p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => addPages(5)}
            disabled={pages >= LIMITS.reading.max}
          >
            <Plus className="icon icon--sm" aria-hidden="true" />
            Add 5 pages
          </button>
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => addPages(15)}
            disabled={pages >= LIMITS.reading.max}
          >
            <Plus className="icon icon--sm" aria-hidden="true" />
            Add 15 pages
          </button>
        </div>
      </div>
    </section>
  );
}
