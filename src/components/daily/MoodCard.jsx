import { Check, CloudDrizzle, CloudRain, Heart, Leaf, Moon, Sun } from 'lucide-react';
import { LIMITS, MOOD_IDS, MOOD_LABELS } from '../../lib/constants';

const MOOD_ICONS = {
  joyful: Sun,
  calm: Leaf,
  grateful: Heart,
  tired: Moon,
  anxious: CloudDrizzle,
  low: CloudRain,
};

export function MoodCard({ dateKey, mood, note, onMoodChange, onNoteChange }) {
  return (
    <section id="mood" className="card flex h-full flex-col p-5 md:p-6" aria-labelledby="mood-heading">
      <div className="panel-head flex-wrap">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="icon-tile"
            style={{
              '--nv-tile-bg': 'var(--nv-color-rose-tint)',
              '--nv-tile-fg': 'var(--nv-color-rose-deep)',
            }}
            aria-hidden="true"
          >
            <Heart className="icon" />
          </span>
          <div className="min-w-0">
            <h2 id="mood-heading" className="panel-title">
              Mood
            </h2>
            <p className="panel-kicker mt-0.5">Name how you feel, then add a note if you want.</p>
          </div>
        </div>
        {mood ? <span className="tag tag--rose">Mood logged</span> : null}
      </div>

      <fieldset className="mt-5 min-w-0">
        <legend className="sr-only">Today&apos;s mood</legend>
        <div className="choice-grid">
          {MOOD_IDS.map((moodId) => {
            const Icon = MOOD_ICONS[moodId];
            return (
              <label key={moodId} className="choice-chip">
                <input
                  type="radio"
                  name={`mood-${dateKey}`}
                  value={moodId}
                  checked={mood === moodId}
                  onChange={() => onMoodChange(moodId)}
                  className="sr-only choice-chip__input"
                />
                <span className="choice-chip__face">
                  <Icon className="icon" aria-hidden="true" />
                  <span>{MOOD_LABELS[moodId]}</span>
                  <Check className="icon icon--sm choice-chip__check" aria-hidden="true" />
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="field mt-5">
        <label htmlFor="mood-note" className="field__label">
          <span>Mood note</span>
          <span className="field__optional">
            {note.length}/{LIMITS.moodNote.max}
          </span>
        </label>
        <textarea
          id="mood-note"
          className="field__control min-h-20"
          rows={2}
          maxLength={LIMITS.moodNote.max}
          placeholder="What's shaping your mood today?"
          value={note}
          onChange={(event) => onNoteChange(event.target.value)}
          aria-describedby="mood-note-hint"
        />
        <p id="mood-note-hint" className="field__hint">
          Optional. A line or two is plenty.
        </p>
      </div>
    </section>
  );
}
