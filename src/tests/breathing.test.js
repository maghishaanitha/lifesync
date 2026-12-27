import { describe, expect, it } from 'vitest';
import {
  BREATH_CYCLE_MS,
  BREATH_IDLE_FRAME,
  BREATH_PATTERN,
  formatBreathSession,
  getBreathFrame,
} from '../lib/breathing';

describe('breathing pattern', () => {
  it('is a 4-4-6 pattern with a 14 second cycle', () => {
    expect(BREATH_PATTERN.map((phase) => phase.id)).toEqual(['inhale', 'hold', 'exhale']);
    expect(BREATH_PATTERN.map((phase) => phase.seconds)).toEqual([4, 4, 6]);
    expect(BREATH_CYCLE_MS).toBe(14000);
  });

  it('starts at the smallest orb on inhale with a full countdown', () => {
    const frame = getBreathFrame(0);
    expect(frame.phase.id).toBe('inhale');
    expect(frame.phaseIndex).toBe(0);
    expect(frame.cycle).toBe(0);
    expect(frame.progress).toBe(0);
    expect(frame.remaining).toBe(4);
    expect(frame.scale).toBeCloseTo(0.74, 5);
  });

  it('grows the orb through inhale, holds, then shrinks through exhale', () => {
    // Halfway through inhale: eased progress 0.5 -> scale 0.74 + 0.26 * 0.5 = 0.87
    const inhaleMid = getBreathFrame(2000);
    expect(inhaleMid.phase.id).toBe('inhale');
    expect(inhaleMid.progress).toBeCloseTo(0.5, 5);
    expect(inhaleMid.remaining).toBe(2);
    expect(inhaleMid.scale).toBeCloseTo(0.87, 5);

    const inhaleEnd = getBreathFrame(3999);
    expect(inhaleEnd.phase.id).toBe('inhale');
    expect(inhaleEnd.remaining).toBe(1);
    expect(inhaleEnd.scale).toBeGreaterThan(0.999);

    const holdStart = getBreathFrame(4000);
    expect(holdStart.phase.id).toBe('hold');
    expect(holdStart.phaseIndex).toBe(1);
    expect(holdStart.remaining).toBe(4);
    expect(holdStart.scale).toBe(1);

    const holdMid = getBreathFrame(6000);
    expect(holdMid.phase.id).toBe('hold');
    expect(holdMid.remaining).toBe(2);
    expect(holdMid.scale).toBe(1);

    const exhaleStart = getBreathFrame(8000);
    expect(exhaleStart.phase.id).toBe('exhale');
    expect(exhaleStart.phaseIndex).toBe(2);
    expect(exhaleStart.remaining).toBe(6);
    expect(exhaleStart.scale).toBe(1);

    const exhaleMid = getBreathFrame(11000);
    expect(exhaleMid.phase.id).toBe('exhale');
    expect(exhaleMid.progress).toBeCloseTo(0.5, 5);
    expect(exhaleMid.remaining).toBe(3);
    expect(exhaleMid.scale).toBeCloseTo(0.87, 5);

    const exhaleEnd = getBreathFrame(13999);
    expect(exhaleEnd.phase.id).toBe('exhale');
    expect(exhaleEnd.remaining).toBe(1);
    expect(exhaleEnd.scale).toBeLessThan(0.741);
  });

  it('rolls into the next cycle seamlessly', () => {
    const next = getBreathFrame(14000);
    expect(next.phase.id).toBe('inhale');
    expect(next.phaseIndex).toBe(0);
    expect(next.cycle).toBe(1);
    expect(next.remaining).toBe(4);
    expect(next.scale).toBeCloseTo(0.74, 5);

    const thirdCycleHold = getBreathFrame(14000 * 2 + 4000);
    expect(thirdCycleHold.cycle).toBe(2);
    expect(thirdCycleHold.phase.id).toBe('hold');
  });

  it('handles negative, missing and non-finite input as the starting frame', () => {
    for (const value of [-5000, NaN, undefined, null, 'nope']) {
      const frame = getBreathFrame(value);
      expect(frame.phase.id).toBe('inhale');
      expect(frame.progress).toBe(0);
      expect(frame.remaining).toBe(4);
      expect(frame.cycle).toBe(0);
      expect(frame.scale).toBeCloseTo(0.74, 5);
    }
    expect(BREATH_IDLE_FRAME.phase.id).toBe('inhale');
    expect(BREATH_IDLE_FRAME.remaining).toBe(4);
  });

  it('never reports zero seconds remaining inside a phase', () => {
    for (let ms = 0; ms < BREATH_CYCLE_MS * 2; ms += 137) {
      const frame = getBreathFrame(ms);
      expect(frame.remaining).toBeGreaterThanOrEqual(1);
      expect(frame.remaining).toBeLessThanOrEqual(frame.phase.seconds);
      expect(frame.scale).toBeGreaterThanOrEqual(0.74 - 1e-9);
      expect(frame.scale).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('formats elapsed session time as minutes and seconds', () => {
    expect(formatBreathSession(0)).toBe('0:00');
    expect(formatBreathSession(999)).toBe('0:00');
    expect(formatBreathSession(9000)).toBe('0:09');
    expect(formatBreathSession(65000)).toBe('1:05');
    expect(formatBreathSession(600000)).toBe('10:00');
    expect(formatBreathSession(undefined)).toBe('0:00');
  });
});
