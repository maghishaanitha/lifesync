import { Link } from 'react-router-dom';
import { ArrowLeft, House } from 'lucide-react';
import { usePageTitle } from '../hooks/usePageTitle';
import { NovaStar } from '../components/layout/Brand';

export function NotFoundPage() {
  usePageTitle('Page not found');

  return (
    <div className="flex justify-center py-6 md:py-14">
      <section className="card w-full max-w-xl p-7 text-center md:p-10" aria-labelledby="not-found-heading">
        <span
          className="mx-auto grid h-16 w-16 place-items-center rounded-panel bg-night text-sun"
          aria-hidden="true"
        >
          <NovaStar className="h-8 w-8" />
        </span>
        <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-ink-muted">
          Error 404
        </p>
        <h1 id="not-found-heading" className="mt-2 text-3xl md:text-4xl">
          This page drifted off orbit
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base text-ink-muted">
          The page you were looking for doesn&apos;t exist, but your planner is safe and
          exactly where you left it.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link to="/" className="btn btn--primary btn--lg">
            <House className="icon" aria-hidden="true" />
            Back to today
          </Link>
          <Link to="/daily" className="btn btn--secondary btn--lg">
            <ArrowLeft className="icon" aria-hidden="true" />
            Daily Planner
          </Link>
        </div>
      </section>
    </div>
  );
}
