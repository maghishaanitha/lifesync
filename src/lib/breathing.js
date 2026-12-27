/** Guided breathing pattern: 4 seconds in, 4 hold, 6 out. */
export const BREATH_PATTERN = Object.freeze([
  Object.freeze({
    id: 'inhale',
    label: 'Breathe in',
    hint: 'Slow and steady through your nose',
    seconds: 4,
    from: 0.74,
    to: 1,
  }),
  Object.freeze({
    id: 'hold',
    label: 'Hold',
    hint: 'Soft and easy, no strain',
    seconds: 4,
    from: 1,
    to: 1,
  }),
  Object.freeze({
    id: 'exhale',
    label: 'Breathe out',
    hint: 'Let it go slowly through your mouth',
    seconds: 6,
    from: 1,
    to: 0.74,
  }),
]);

export const BREATH_CYCLE_SECONDS = BREATH_PATTERN.reduce((sum, phase) => sum + phase.seconds, 0);
export const BREATH_CYCLE_MS = BREATH_CYCLE_SECONDS * 1000;
export const BREATH_IDLE_FRAME = Object.freeze({
  phaseIndex: 0,
  phase: BREATH_PATTERN[0],
  progress: 0,
  remaining: BREATH_PATTERN[0].seconds,
  cycle: 0,
  scale: BREATH_PATTERN[0].from,
  totalElapsedMs: 0,
});

function easeInOutSine(progress) {
  return (1 - Math.cos(Math.PI * progress)) / 2;
}

/**
 * Pure frame calculator for the breathing exercise.
 * `elapsedMs` is active (unpaused) time in milliseconds.
 */
export function getBreathFrame(elapsedMs) {
  const safeElapsed = Number.isFinite(elapsedMs) && elapsedMs > 0 ? elapsedMs : 0;
  const cycle = Math.floor(safeElapsed / BREATH_CYCLE_MS);
  const inCycle = safeElapsed - cycle * BREATH_CYCLE_MS;

  let cursor = 0;
  for (let index = 0; index < BREATH_PATTERN.length; index += 1) {
    const phase = BREATH_PATTERN[index];
    const duration = phase.seconds * 1000;
    const phaseEnd = cursor + duration;
    if (inCycle < phaseEnd || index === BREATH_PATTERN.length - 1) {
      const phaseElapsed = Math.min(Math.max(inCycle - cursor, 0), duration);
      const progress = phaseElapsed / duration;
      const eased = easeInOutSine(progress);
      return {
        phaseIndex: index,
        phase,
        progress,
        remaining: Math.max(1, Math.ceil((duration - phaseElapsed) / 1000)),
        cycle,
        scale: phase.from + (phase.to - phase.from) * eased,
        totalElapsedMs: safeElapsed,
      };
    }
    cursor = phaseEnd;
  }

  return BREATH_IDLE_FRAME;
}

export function formatBreathSession(elapsedMs) {
  const totalSeconds = Math.floor((Number.isFinite(elapsedMs) ? elapsedMs : 0) / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}
