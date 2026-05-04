import type { GameState, Vec2 } from '@/types/domain';

export type Target = {
  id: number;
  position: Vec2;
  destroyed: boolean;
};

export function createTargets(): Target[] {
  return [
    { id: 1, position: { x: -55, y: 18 }, destroyed: false },
    { id: 2, position: { x: -20, y: 62 }, destroyed: false },
    { id: 3, position: { x: 0, y: 26 }, destroyed: false },
    { id: 4, position: { x: 30, y: 52 }, destroyed: false },
    { id: 5, position: { x: 58, y: 18 }, destroyed: false },
  ];
}

export function tickTargetTimer(state: GameState): void {
  if (state.mode === 5 && state.playing && !state.paused) {
    state.targetTimer += 1 / state.fpsCap;
  }
}
