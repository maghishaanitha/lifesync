export function ProgressBar({ value, label, color, thin = false, onNight = false, className = '' }) {
  const numeric = Number.isFinite(value) ? value : 0;
  const clamped = Math.min(100, Math.max(0, numeric));

  return (
    <div
      className={`progress${thin ? ' progress--thin' : ''}${onNight ? ' progress--night' : ''} ${className}`.trim()}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clamped)}
    >
      <span
        className="progress__bar"
        style={{
          '--nv-progress': clamped,
          ...(color ? { '--nv-progress-color': color } : {}),
        }}
      />
    </div>
  );
}
