import { createInputBuffers, nullInputs } from '@/input';
import type {
  CharacterId,
  GameSettings,
  GameState,
  PlayerSlot,
  PlayerState,
} from '@/types/domain';

const DEFAULT_SETTINGS: GameSettings = {
  turbo: false,
  lCancelType: 0,
  blastzoneWrapping: false,
  flashOnLCancel: false,
  dustLessPerfectWavedash: false,
  phantomThreshold: 0.01,
  everyCharWallJump: false,
  tapJumpOff: [false, false, false, false],
};

export function createGameState(): GameState {
  return {
    mode: 20,
    frame: 0,
    playing: false,
    paused: false,
    frameByFrame: false,
    showDebug: false,
    showEffects: true,
    alphaEnabled: true,
    fpsCap: 60,
    ports: 1,
    selectedStage: 0,
    matchTimer: 480,
    startTimer: 1.5,
    targetTimer: 0,
    players: [0, 1, 2, 3].map((slot) => createPlayer(slot as PlayerSlot)),
    settings: { ...DEFAULT_SETTINGS },
    inputBuffers: createInputBuffers(),
  };
}

export function createPlayer(slot: PlayerSlot): PlayerState {
  return {
    slot,
    kind: slot === 0 ? 'human' : 'empty',
    character: slot as CharacterId,
    tag: slot === 0 ? 'P1' : '',
    palette: slot,
    stocks: 4,
    percent: 0,
    position: { x: slot === 0 ? -50 : 50, y: 50 },
    velocity: { x: 0, y: 0 },
    knockbackVelocity: { x: 0, y: 0 },
    face: slot === 1 ? -1 : 1,
    grounded: false,
    actionState: {
      name: 'WAIT',
      frame: 0,
      cancellable: true,
      grounded: true,
    },
  };
}

export function resetMatchState(state: GameState): void {
  state.frame = 0;
  state.playing = true;
  state.paused = false;
  state.matchTimer = 480;
  state.startTimer = 1.5;
  state.targetTimer = 0;
  state.inputBuffers = createInputBuffers();
  for (const player of state.players) {
    if (player.kind !== 'empty') {
      player.stocks = state.mode === 5 ? 1 : 4;
      player.percent = 0;
      player.velocity = { x: 0, y: 0 };
      player.knockbackVelocity = { x: 0, y: 0 };
      player.actionState = { name: 'WAIT', frame: 0, cancellable: true, grounded: true };
    }
    state.inputBuffers[player.slot] = nullInputs();
  }
}
