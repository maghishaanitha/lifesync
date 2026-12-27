import { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Wind } from 'lucide-react';
import {
  BREATH_IDLE_FRAME,
  BREATH_PATTERN,
  formatBreathSession,
  getBreathFrame,
} from '../../lib/breathing';
import { NovaStar } from '../layout/Brand';

const IDLE_SCALE = 0.74;
const REDUCED_MOTION_SCALE = 0.9;

function sessionParts() {
  return BREATH_PATTERN.map((phase) => `${phase.seconds} ${phase.id}`).join(', ');
}

export function BreathingCard() {
  const [status, setStatus] = useState('idle');
  const [frame, setFrame] = useState(BREATH_IDLE_FRAME);
  const orbRef = useRef(null);
  const rafRef = useRef(0);
  const startedAtRef = useRef(0);
  const elapsedRef = useRef(0);
  const reduceMotionRef = useRef(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyPreference = () => {
      reduceMotionRef.current = query.matches;
      if (!rafRef.current) {
        orbRef.current?.style.setProperty(
          '--nv-breath-scale',
          query.matches ? String(REDUCED_MOTION_SCALE) : String(IDLE_SCALE),
        );
      }
    };
    applyPreference();
    if (typeof query.addEventListener === 'function') {
      query.addEventListener('change', applyPreference);
    }
    return () => {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
      if (typeof query.removeEventListener === 'function') {
        query.removeEventListener('change', applyPreference);
      }
    };
  }, []);

  const applyVisual = useCallback((nextFrame) => {
    const scale = reduceMotionRef.current ? REDUCED_MOTION_SCALE : nextFrame.scale;
    orbRef.current?.style.setProperty('--nv-breath-scale', scale.toFixed(3));
  }, []);

  const runLoop = useCallback(() => {
    const tick = () => {
      const elapsed = elapsedRef.current + Math.max(0, performance.now() - startedAtRef.current);
      const nextFrame = getBreathFrame(elapsed);
      applyVisual(nextFrame);
      setFrame((previous) =>
        previous.phaseIndex === nextFrame.phaseIndex &&
        previous.remaining === nextFrame.remaining &&
        previous.cycle === nextFrame.cycle
          ? previous
          : nextFrame,
      );
      rafRef.current = window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [applyVisual]);

  const startFresh = () => {
    elapsedRef.current = 0;
    startedAtRef.current = performance.now();
    setStatus('running');
    runLoop();
  };

  const pause = () => {
    window.cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    elapsedRef.current += Math.max(0, performance.now() - startedAtRef.current);
    setStatus('paused');
  };

  const resume = () => {
    startedAtRef.current = performance.now();
    setStatus('running');
    runLoop();
  };

  const reset = () => {
    window.cancelAnimationFrame(rafRef.current);
    rafRef.current = 0;
    elapsedRef.current = 0;
    setFrame(BREATH_IDLE_FRAME);
    applyVisual(BREATH_IDLE_FRAME);
    setStatus('idle');
  };

  const isIdle = status === 'idle';
  const phaseLabel = isIdle ? 'Ready when you are' : frame.phase.label;
  const hint = isIdle
    ? 'Sit comfortably, drop your shoulders, and follow the orb.'
    : frame.phase.hint;
  const detail = isIdle
    ? '4 seconds in, 4 hold, 6 out'
    : status === 'paused'
      ? `Paused at ${frame.phase.label.toLowerCase()}, ${frame.remaining} seconds left in this phase`
      : `${frame.remaining} ${frame.remaining === 1 ? 'second' : 'seconds'} left, cycle ${frame.cycle + 1}, ${formatBreathSession(frame.totalElapsedMs)} elapsed`;

  return (
    <section
      id="breathing"
      className="card flex h-full flex-col p-5 md:p-6"
      aria-labelledby="breathing-heading"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span
          className="icon-tile"
          style={{
            '--nv-tile-bg': 'var(--nv-color-iris-tint)',
            '--nv-tile-fg': 'var(--nv-color-iris-deep)',
          }}
          aria-hidden="true"
        >
          <Wind className="icon" />
        </span>
        <div className="min-w-0">
          <h2 id="breathing-heading" className="panel-title">
            Breathing space
          </h2>
          <p className="panel-kicker mt-0.5">
            A slow 4, 4, 6 rhythm: <span className="sr-only">{sessionParts()}</span>
            in for 4, hold for 4, out for 6.
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center pt-5">
        <div className="breath-stage">
          <div
            ref={orbRef}
            className="breath-orb"
            style={{ '--nv-breath-scale': IDLE_SCALE }}
            aria-hidden="true"
          >
            <NovaStar className="breath-orb__glyph" />
          </div>
        </div>

        <div className="mt-3 flex min-h-28 w-full flex-col items-center text-center">
          <p className="breath-phase" aria-live="polite" aria-atomic="true">
            {phaseLabel}
          </p>
          <p className="mt-1 max-w-xs text-sm text-ink-muted" aria-hidden="true">
            {detail}
          </p>
          <p className="mt-2 max-w-xs text-xs text-ink-muted">{hint}</p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          {isIdle ? (
            <button type="button" className="btn btn--primary" onClick={startFresh}>
              <Play className="icon" aria-hidden="true" />
              Start breathing
            </button>
          ) : null}

          {status === 'running' ? (
            <>
              <button type="button" className="btn btn--secondary" onClick={pause}>
                <Pause className="icon" aria-hidden="true" />
                Pause
              </button>
              <button type="button" className="btn btn--secondary" onClick={reset}>
                End session
              </button>
            </>
          ) : null}

          {status === 'paused' ? (
            <>
              <button type="button" className="btn btn--primary" onClick={resume}>
                <Play className="icon" aria-hidden="true" />
                Resume
              </button>
              <button type="button" className="btn btn--secondary" onClick={reset}>
                <RotateCcw className="icon" aria-hidden="true" />
                Reset
              </button>
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
