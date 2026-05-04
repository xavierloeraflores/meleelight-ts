import { describe, expect, it } from 'vitest';
import { deaden, nullInput, tasRescale } from '@/input';

describe('input helpers', () => {
  it('creates a neutral input frame', () => {
    expect(nullInput()).toMatchObject({
      a: false,
      lsX: 0,
      lsY: 0,
      lA: 0,
      rA: 0,
    });
  });

  it('applies the melee deadzone', () => {
    expect(deaden(0.1)).toBe(0);
    expect(deaden(0.4)).toBe(0.4);
    expect(deaden(-0.4)).toBe(-0.4);
  });

  it('retracts diagonals into the unit circle', () => {
    const [x, y] = tasRescale(1, 1);
    expect(Math.hypot(x, y)).toBeLessThanOrEqual(1);
  });
});
