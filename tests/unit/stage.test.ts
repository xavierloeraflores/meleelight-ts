import { describe, expect, it } from 'vitest';
import { getStage, toScreen } from '@/stages';

describe('stage definitions', () => {
  it('keeps battlefield coordinates centered on the canvas', () => {
    const battlefield = getStage(0);
    expect(battlefield.id).toBe('battlefield');
    expect(toScreen(battlefield, { x: 0, y: 0 })).toEqual({ x: 600, y: 480 });
  });
});
