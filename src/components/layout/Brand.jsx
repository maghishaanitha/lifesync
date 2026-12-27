import { Link } from 'react-router-dom';

export function NovaStar({ className = '' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M11.7 2.3c.55 4.35 2.2 6.65 6.55 7.25-4.35.6-6 2.9-6.55 7.25-.55-4.35-2.2-6.65-6.55-7.25 4.35-.6 6-2.9 6.55-7.25Z"
        fill="currentColor"
      />
      <circle cx="18.6" cy="4.8" r="1.45" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

export function Brand({ to = '/', withSub = false }) {
  return (
    <Link to={to} className="brand" aria-label="Nova life planner, home">
      <span className="brand__mark">
        <NovaStar className="brand__star" />
      </span>
      <span className="min-w-0">
        <span className="brand__name block">nova</span>
        {withSub ? <span className="brand__sub hidden lg:block">life planner</span> : null}
      </span>
    </Link>
  );
}
