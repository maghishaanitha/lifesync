import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  Brain,
  ChevronRight,
  Droplets,
  Dumbbell,
  Smile,
  Zap,
} from 'lucide-react';
import { ProgressBar } from '../ui/ProgressBar';

export function SignalStrip({ summary }) {
  const { signals } = summary;

  const items = [
    {
      key: 'water',
      name: 'Water',
      icon: Droplets,
      to: '/daily#water',
      tone: 'water',
      value: (
        <>
          {signals.water.value}
          <span className="signal__value-unit">/ {signals.water.goal} glasses</span>
        </>
      ),
      status: signals.water.met
        ? 'Goal reached'
        : signals.water.logged
          ? `${signals.water.remaining} glasses to go`
          : `Goal: ${signals.water.goal} glasses`,
      percent: signals.water.ratio * 100,
      color: 'var(--nv-color-water)',
      aria: `Water: ${signals.water.value} of ${signals.water.goal} glasses logged. Open the water tracker.`,
    },
    {
      key: 'reading',
      name: 'Reading',
      icon: BookOpen,
      to: '/daily#reading',
      tone: 'coral',
      value: (
        <>
          {signals.reading.value}
          <span className="signal__value-unit">/ {signals.reading.goal} pages</span>
        </>
      ),
      status: signals.reading.met
        ? 'Goal reached'
        : signals.reading.logged
          ? `${signals.reading.remaining} pages to go`
          : `Goal: ${signals.reading.goal} pages`,
      percent: signals.reading.ratio * 100,
      color: 'var(--nv-color-coral)',
      aria: `Reading: ${signals.reading.value} of ${signals.reading.goal} pages logged. Open the reading counter.`,
    },
    {
      key: 'workout',
      name: 'Workout',
      icon: Dumbbell,
      to: '/daily#workouts',
      tone: 'leaf',
      value: signals.workout.done ? 'Done' : 'Not yet',
      status: signals.workout.weeklyMet
        ? 'Weekly goal met'
        : `${signals.workout.weeklyDone} of ${signals.workout.weeklyGoal} this week`,
      percent: signals.workout.weeklyPercent,
      color: 'var(--nv-color-leaf)',
      aria: `Workout: ${signals.workout.done ? 'done today' : 'not logged today'}, ${signals.workout.weeklyDone} of ${signals.workout.weeklyGoal} this week. Open the weekly workout tracker.`,
    },
    {
      key: 'energy',
      name: 'Energy',
      icon: Zap,
      to: '/daily#energy-focus',
      tone: 'energy',
      value: (
        <>
          {signals.energy.logged ? signals.energy.value : '—'}
          <span className="signal__value-unit">/ 5</span>
        </>
      ),
      status: signals.energy.logged ? signals.energy.label : 'Not rated yet',
      percent: signals.energy.ratio * 100,
      color: 'var(--nv-color-energy)',
      aria: `Energy: ${signals.energy.logged ? `${signals.energy.value} of 5, ${signals.energy.label}` : 'not rated yet'}. Open the energy and focus check-in.`,
    },
    {
      key: 'focus',
      name: 'Focus',
      icon: Brain,
      to: '/daily#energy-focus',
      tone: 'iris',
      value: (
        <>
          {signals.focus.logged ? signals.focus.value : '—'}
          <span className="signal__value-unit">/ 5</span>
        </>
      ),
      status: signals.focus.logged ? signals.focus.label : 'Not rated yet',
      percent: signals.focus.ratio * 100,
      color: 'var(--nv-color-iris)',
      aria: `Focus: ${signals.focus.logged ? `${signals.focus.value} of 5, ${signals.focus.label}` : 'not rated yet'}. Open the energy and focus check-in.`,
    },
    {
      key: 'mood',
      name: 'Mood',
      icon: Smile,
      to: '/daily#mood',
      tone: 'rose',
      value: signals.mood.logged ? signals.mood.label : '—',
      status: signals.mood.logged ? 'Logged today' : 'Tap to add a mood',
      percent: signals.mood.ratio * 100,
      color: 'var(--nv-color-rose)',
      aria: `Mood: ${signals.mood.logged ? signals.mood.label : 'not logged yet'}. Open the mood check-in.`,
    },
  ];

  return (
    <section
      aria-labelledby="signals-heading"
      className="overflow-hidden rounded-panel border border-line bg-surface shadow-card"
    >
      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 px-5 pb-4 pt-5 md:px-6 md:pb-5 md:pt-6">
        <div className="min-w-0">
          <h2 id="signals-heading" className="text-xl">
            Today&apos;s signals
          </h2>
          <p className="panel-kicker mt-1">Six small check-ins that shape your day.</p>
        </div>
        <Link to="/daily" className="link">
          Open daily check-in
          <ChevronRight className="icon icon--sm" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-[var(--nv-border-width)] border-t border-line bg-line min-[360px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.key} to={item.to} className="signal" aria-label={item.aria}>
              <span className="signal__top">
                <span
                  className="icon-tile icon-tile--sm"
                  style={{
                    '--nv-tile-bg': `var(--nv-color-${item.tone}-tint)`,
                    '--nv-tile-fg': `var(--nv-color-${item.tone}-deep)`,
                  }}
                  aria-hidden="true"
                >
                  <Icon className="icon" />
                </span>
                <ArrowUpRight className="icon signal__arrow" aria-hidden="true" />
              </span>
              <span className="signal__name">{item.name}</span>
              <span className="signal__value">{item.value}</span>
              <ProgressBar
                value={item.percent}
                label={`${item.name} progress today`}
                color={item.color}
                thin
              />
              <span className="signal__status mt-auto">{item.status}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
