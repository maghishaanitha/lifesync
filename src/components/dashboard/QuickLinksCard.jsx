import { Link } from 'react-router-dom';
import { ArrowUpRight, CalendarDays, Lightbulb, ListChecks, Wind } from 'lucide-react';

const LINKS = [
  {
    to: '/daily',
    label: 'Daily check-in',
    description: 'Water, reading, workouts, energy, focus and mood.',
    icon: ListChecks,
    tone: 'water',
  },
  {
    to: '/week',
    label: 'My Week',
    description: 'Plan tasks for every day, Monday to Sunday.',
    icon: CalendarDays,
    tone: 'coral',
  },
  {
    to: '/daily#breathing',
    label: 'Breathing break',
    description: 'A guided 4–4–6 breath to reset in under a minute.',
    icon: Wind,
    tone: 'iris',
  },
  {
    to: '/ideas',
    label: 'Ideas',
    description: 'Save thoughts worth keeping before they slip away.',
    icon: Lightbulb,
    tone: 'energy',
  },
];

export function QuickLinksCard() {
  return (
    <section aria-labelledby="quick-links-heading" className="card flex h-full flex-col p-5 md:p-6">
      <div className="min-w-0">
        <h2 id="quick-links-heading" className="panel-title">
          Where to next
        </h2>
        <p className="panel-kicker mt-1">Everything in Nova, one tap away.</p>
      </div>

      <nav aria-label="Quick links" className="-mx-2 mt-4 flex flex-1 flex-col justify-center divide-y divide-line">
        {LINKS.map(({ to, label, description, icon: Icon, tone }) => (
          <Link key={to} to={to} className="quick-link">
            <span
              className="icon-tile"
              style={{
                '--nv-tile-bg': `var(--nv-color-${tone}-tint)`,
                '--nv-tile-fg': `var(--nv-color-${tone}-deep)`,
              }}
              aria-hidden="true"
            >
              <Icon className="icon" />
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold leading-sm text-ink">{label}</span>
              <span className="mt-0.5 block text-xs leading-xs text-ink-muted">{description}</span>
            </span>
            <ArrowUpRight className="icon quick-link__arrow" aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </section>
  );
}
