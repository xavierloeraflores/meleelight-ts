import { CHARACTERS } from '@/characters';
import { STAGES } from '@/stages';
import type { GameMode, GameState } from '@/types/domain';

export function drawMenu(ctx: CanvasRenderingContext2D, state: GameState): void {
  ctx.save();
  ctx.clearRect(0, 0, 1200, 750);
  switch (state.mode) {
    case 20:
      drawStartup(ctx);
      break;
    case 0:
      drawTitle(ctx);
      break;
    case 1:
      drawMainMenu(ctx);
      break;
    case 2:
      drawCharacterSelect(ctx, state);
      break;
    case 6:
      drawStageSelect(ctx, state);
      break;
    case 7:
      drawTargetSelect(ctx, state);
      break;
    case 10:
      drawPanel(ctx, 'Sound', ['Master volume', 'Music volume', 'SFX volume']);
      break;
    case 11:
      drawPanel(ctx, 'Gameplay', ['Turbo', 'L-cancel mode', 'Blastzone wrapping']);
      break;
    case 12:
      drawPanel(ctx, 'Keyboard Controls', ['WASD: left stick', 'Arrows: C-stick', 'L/K/O/P: face buttons']);
      break;
    case 13:
      drawPanel(ctx, 'Credits', ['Schmoo', 'Tatatat0', 'Bites', 'Melee Light contributors']);
      break;
    case 14:
      drawPanel(ctx, 'Controller Calibration', ['Move sticks through the gate', 'Press A to confirm']);
      break;
    case 15:
      drawPanel(ctx, 'Data', ['Target records', 'Replays', 'Local settings']);
      break;
    default:
      break;
  }
  ctx.restore();
}

export function nextMenuMode(mode: GameMode): GameMode {
  if (mode === 20) {
    return 0;
  }
  if (mode === 0) {
    return 1;
  }
  if (mode === 1) {
    return 2;
  }
  if (mode === 2) {
    return 6;
  }
  if (mode === 6) {
    return 3;
  }
  return mode;
}

function drawStartup(ctx: CanvasRenderingContext2D): void {
  drawBase(ctx);
  ctx.font = '900 54px Arial';
  ctx.fillStyle = '#f6fbff';
  ctx.textAlign = 'center';
  ctx.fillText('Melee Light', 600, 300);
  ctx.font = '700 22px Arial';
  ctx.fillText('Press A / Enter', 600, 340);
}

function drawTitle(ctx: CanvasRenderingContext2D): void {
  drawBase(ctx);
  ctx.font = '900 80px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 8;
  ctx.strokeText('Melee Light', 600, 300);
  ctx.fillText('Melee Light', 600, 300);
  ctx.font = '700 24px Arial';
  ctx.fillText('Press A / Enter', 600, 390);
}

function drawMainMenu(ctx: CanvasRenderingContext2D): void {
  drawBase(ctx);
  ctx.textAlign = 'center';
  ctx.font = '900 42px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Main Menu', 600, 170);
  const items = ['Versus', 'Target Test', 'Target Builder', 'Options', 'Credits'];
  items.forEach((item, index) => drawMenuItem(ctx, item, 600, 250 + index * 70, index === 0));
}

function drawCharacterSelect(ctx: CanvasRenderingContext2D, state: GameState): void {
  drawBase(ctx);
  ctx.font = '900 38px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Character Select', 600, 90);
  CHARACTERS.forEach((character, index) => {
    const x = 180 + index * 210;
    ctx.fillStyle = state.players[0].character === character.id ? '#ffffff' : 'rgba(255,255,255,0.32)';
    ctx.fillRect(x - 72, 190, 144, 144);
    ctx.fillStyle = character.color;
    ctx.fillRect(x - 58, 204, 116, 116);
    ctx.fillStyle = '#111827';
    ctx.font = '700 18px Arial';
    ctx.fillText(character.name, x, 370);
  });
}

function drawStageSelect(ctx: CanvasRenderingContext2D, state: GameState): void {
  drawBase(ctx);
  ctx.font = '900 38px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Stage Select', 600, 90);
  STAGES.forEach((stage, index) => {
    const x = 180 + (index % 3) * 420;
    const y = 220 + Math.floor(index / 3) * 190;
    ctx.fillStyle = state.selectedStage === index ? '#ffffff' : 'rgba(255,255,255,0.3)';
    ctx.fillRect(x - 140, y - 70, 280, 120);
    ctx.fillStyle = '#18243f';
    ctx.fillRect(x - 130, y - 60, 260, 100);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px Arial';
    ctx.fillText(stage.name, x, y);
  });
}

function drawTargetSelect(ctx: CanvasRenderingContext2D, state: GameState): void {
  drawBase(ctx);
  ctx.font = '900 38px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Target Test', 600, 90);
  ctx.font = '700 24px Arial';
  ctx.fillText(`Selected: ${CHARACTERS[state.players[0].character].name}`, 600, 180);
  drawMenuItem(ctx, 'Start Target Test', 600, 280, true);
}

function drawPanel(ctx: CanvasRenderingContext2D, title: string, rows: string[]): void {
  drawBase(ctx);
  ctx.textAlign = 'center';
  ctx.font = '900 38px Arial';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(title, 600, 130);
  rows.forEach((row, index) => drawMenuItem(ctx, row, 600, 240 + index * 72, index === 0));
}

function drawMenuItem(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  selected: boolean,
): void {
  ctx.fillStyle = selected ? '#f8f6d9' : 'rgba(255,255,255,0.75)';
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 5;
  ctx.font = selected ? '900 30px Arial' : '700 28px Arial';
  ctx.strokeText(label, x, y);
  ctx.fillText(label, x, y);
}

function drawBase(ctx: CanvasRenderingContext2D): void {
  const gradient = ctx.createLinearGradient(0, 0, 0, 750);
  gradient.addColorStop(0, '#1a2340');
  gradient.addColorStop(0.55, '#244d78');
  gradient.addColorStop(1, '#10131f');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 750);
}
