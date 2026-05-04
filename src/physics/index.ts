import { getCharacter } from '@/characters';
import { getStage } from '@/stages';
import type { GameState, InputFrame, PlayerState, StageDefinition } from '@/types/domain';

const GROUND_Y = 0;

export function stepPhysics(state: GameState, inputs: InputFrame[]): void {
  const stage = getStage(state.selectedStage);
  for (const player of state.players) {
    if (player.kind === 'empty') {
      continue;
    }
    const input = inputs[player.slot] ?? inputs[0];
    simulatePlayer(state, stage, player, input);
  }
}

export function simulatePlayer(
  state: GameState,
  stage: StageDefinition,
  player: PlayerState,
  input: InputFrame,
): void {
  const character = getCharacter(player.character);
  const horizontal = input.lsX;
  const runSpeed = character.runSpeed * (input.lA > 0.3 || input.rA > 0.3 ? 0.55 : 1);

  player.velocity.x = horizontal * runSpeed;
  if (Math.abs(horizontal) > 0.15) {
    player.face = horizontal > 0 ? 1 : -1;
    player.actionState = {
      name: Math.abs(horizontal) > 0.75 ? 'DASH' : 'WALK',
      frame: player.actionState.name === 'DASH' || player.actionState.name === 'WALK' ? player.actionState.frame + 1 : 1,
      cancellable: true,
      grounded: player.grounded,
    };
  }

  if (player.grounded && (input.x || input.y || input.lsY > 0.75)) {
    player.velocity.y = character.jumpVelocity;
    player.grounded = false;
    player.actionState = { name: 'JUMPF', frame: 1, cancellable: false, grounded: false };
  }

  if (!player.grounded) {
    player.velocity.y -= character.gravity;
    player.velocity.y = Math.max(player.velocity.y, -character.fallSpeed);
    if (input.lsY < -0.75) {
      player.velocity.y = Math.max(player.velocity.y - 0.25, -character.fallSpeed * 1.35);
      player.actionState = { name: 'FALLAERIAL', frame: player.actionState.frame + 1, cancellable: true, grounded: false };
    }
  }

  if (input.a || input.b || Math.abs(input.csX) > 0.3 || Math.abs(input.csY) > 0.3) {
    player.actionState = {
      name: input.b ? 'SPECIAL' : Math.abs(input.csX) > 0.3 || Math.abs(input.csY) > 0.3 ? 'SMASH' : 'ATTACK',
      frame: player.actionState.name === 'ATTACK' || player.actionState.name === 'SMASH' ? player.actionState.frame + 1 : 1,
      cancellable: false,
      grounded: player.grounded,
    };
  }

  player.position.x += player.velocity.x;
  player.position.y += player.velocity.y;
  applyStageCollision(stage, player);
  applyBlastzone(state, stage, player);

  if (Math.abs(player.velocity.x) < 0.05 && player.grounded && !input.a && !input.b) {
    player.actionState = { name: 'WAIT', frame: player.actionState.frame + 1, cancellable: true, grounded: true };
  }
}

export function applyStageCollision(stage: StageDefinition, player: PlayerState): void {
  const ground = stage.ground[0];
  const left = ground[0].x;
  const right = ground[1].x;
  if (player.position.x >= left && player.position.x <= right && player.position.y <= GROUND_Y) {
    player.position.y = GROUND_Y;
    player.velocity.y = 0;
    if (!player.grounded) {
      player.actionState = { name: 'LANDING', frame: 1, cancellable: true, grounded: true };
    }
    player.grounded = true;
  } else if (player.position.y > GROUND_Y + 0.05) {
    player.grounded = false;
  }

  for (const platform of stage.platforms) {
    const [a, b] = platform;
    const platformY = a.y;
    const above = player.position.y >= platformY;
    const falling = player.velocity.y <= 0;
    const within = player.position.x >= a.x && player.position.x <= b.x;
    if (above && falling && within && player.position.y + player.velocity.y <= platformY) {
      player.position.y = platformY;
      player.velocity.y = 0;
      player.grounded = true;
      player.actionState = { name: 'LANDING', frame: 1, cancellable: true, grounded: true };
    }
  }
}

export function applyBlastzone(state: GameState, stage: StageDefinition, player: PlayerState): void {
  const { min, max } = stage.blastzone;
  const out =
    player.position.x < min.x ||
    player.position.x > max.x ||
    player.position.y < min.y ||
    player.position.y > max.y;
  if (!out) {
    return;
  }
  player.stocks = Math.max(0, player.stocks - 1);
  const spawn = stage.respawnPoints[player.slot] ?? stage.respawnPoints[0];
  player.position = { ...spawn };
  player.velocity = { x: 0, y: 0 };
  player.knockbackVelocity = { x: 0, y: 0 };
  player.percent = 0;
  player.grounded = false;
  player.actionState = { name: player.stocks === 0 ? 'DEAD' : 'REBIRTH', frame: 1, cancellable: false, grounded: false };
  if (state.players.filter((p) => p.kind !== 'empty' && p.stocks > 0).length <= 1 && state.mode === 3) {
    state.playing = false;
  }
}
