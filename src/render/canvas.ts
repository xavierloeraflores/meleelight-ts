import { getCharacter } from '@/characters';
import { getStage, toScreen } from '@/stages';
import type { GameState, PlayerState, StageDefinition, Vec2 } from '@/types/domain';
import { byId } from '@/platform/dom';

export type CanvasLayers = {
  BG1: HTMLCanvasElement;
  BG2: HTMLCanvasElement;
  FG1: HTMLCanvasElement;
  FG2: HTMLCanvasElement;
  UI: HTMLCanvasElement;
};

export type CanvasContexts = {
  BG1: CanvasRenderingContext2D;
  BG2: CanvasRenderingContext2D;
  FG1: CanvasRenderingContext2D;
  FG2: CanvasRenderingContext2D;
  UI: CanvasRenderingContext2D;
};

export type Renderer = {
  layers: CanvasLayers;
  contexts: CanvasContexts;
  layerSwitches: Record<keyof CanvasLayers, boolean>;
};

export function createRenderer(): Renderer {
  const layers: CanvasLayers = {
    BG1: byId<HTMLCanvasElement>('background1Canvas'),
    BG2: byId<HTMLCanvasElement>('background2Canvas'),
    FG1: byId<HTMLCanvasElement>('foreground1Canvas'),
    FG2: byId<HTMLCanvasElement>('foreground2Canvas'),
    UI: byId<HTMLCanvasElement>('uiCanvas'),
  };
  const contexts = Object.fromEntries(
    Object.entries(layers).map(([key, canvas]) => {
      const context = canvas.getContext('2d');
      if (!context) {
        throw new Error(`Missing 2D context for ${key}`);
      }
      return [key, context];
    }),
  ) as CanvasContexts;
  return {
    layers,
    contexts,
    layerSwitches: {
      BG1: true,
      BG2: true,
      FG1: true,
      FG2: true,
      UI: true,
    },
  };
}

export function resizeCanvases(_renderer: Renderer): void {
  const display = byId<HTMLDivElement>('display');
  const scale = Math.min(window.innerWidth / 1200, (window.innerHeight - 32) / 750, 1);
  display.style.transform = `scale(${Math.max(0.4, scale)})`;
  display.style.transformOrigin = 'top left';
}

export function clearDynamicLayers(renderer: Renderer): void {
  for (const key of ['BG2', 'FG1', 'FG2', 'UI'] as Array<keyof CanvasContexts>) {
    const ctx = renderer.contexts[key];
    ctx.clearRect(0, 0, 1200, 750);
  }
}

export function drawBackground(renderer: Renderer, state: GameState): void {
  const ctx = renderer.contexts.BG1;
  const stage = getStage(state.selectedStage);
  const gradient = ctx.createLinearGradient(0, 0, 0, 750);
  gradient.addColorStop(0, '#11172a');
  gradient.addColorStop(0.45, '#263c66');
  gradient.addColorStop(1, '#0a0d15');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 750);
  ctx.save();
  ctx.globalAlpha = 0.22;
  ctx.strokeStyle = '#ffffff';
  for (let i = 0; i < 80; i++) {
    const x = (i * 173 + state.frame * 0.04) % 1200;
    const y = (i * 97) % 420;
    ctx.beginPath();
    ctx.arc(x, y, i % 3 === 0 ? 1.8 : 1, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.font = '900 80px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(stage.name.toUpperCase(), 600, 130);
  ctx.restore();
}

export function drawStage(renderer: Renderer, state: GameState): void {
  const ctx = renderer.contexts.BG2;
  const stage = getStage(state.selectedStage);
  ctx.save();
  ctx.lineCap = 'round';
  for (const ground of stage.ground) {
    drawSurface(ctx, stage, ground[0], ground[1], '#d2dcff', 18);
    drawSurface(ctx, stage, ground[0], ground[1], '#45517c', 10);
  }
  for (const platform of stage.platforms) {
    drawSurface(ctx, stage, platform[0], platform[1], '#eff5ff', 10);
    drawSurface(ctx, stage, platform[0], platform[1], '#657299', 5);
  }
  ctx.restore();
}

export function drawPlayers(renderer: Renderer, state: GameState): void {
  const ctx = renderer.contexts.FG1;
  const stage = getStage(state.selectedStage);
  for (const player of state.players) {
    if (player.kind !== 'empty') {
      drawPlayer(ctx, stage, player);
    }
  }
}

export function drawOverlay(renderer: Renderer, state: GameState): void {
  const ctx = renderer.contexts.UI;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '900 24px Arial';
  ctx.fillStyle = 'white';
  ctx.strokeStyle = 'black';
  ctx.lineWidth = 5;
  const timer = state.mode === 5 ? state.targetTimer.toFixed(2) : formatTimer(state.matchTimer);
  ctx.strokeText(timer, 532, 50);
  ctx.fillText(timer, 532, 50);

  state.players.forEach((player, index) => {
    if (player.kind === 'empty') {
      return;
    }
    const x = 30 + index * 290;
    const y = 700;
    const character = getCharacter(player.character);
    ctx.fillStyle = 'rgba(0,0,0,0.7)';
    ctx.fillRect(x, y - 54, 250, 44);
    ctx.fillStyle = character.color;
    ctx.fillRect(x, y - 54, 8, 44);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 18px Arial';
    ctx.fillText(`${player.tag || `P${index + 1}`} ${character.name}`, x + 18, y - 34);
    ctx.fillText(`${Math.round(player.percent)}%  ${player.stocks} stocks`, x + 18, y - 14);
  });
  ctx.restore();
}

export function drawDebug(renderer: Renderer, state: GameState): void {
  const ctx = renderer.contexts.FG2;
  if (!state.showDebug) {
    return;
  }
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.5)';
  ctx.fillRect(10, 60, 310, 140);
  ctx.fillStyle = '#ffffff';
  ctx.font = '14px monospace';
  ctx.fillText(`mode=${state.mode} frame=${state.frame}`, 24, 88);
  ctx.fillText(`playing=${String(state.playing)} paused=${String(state.paused)}`, 24, 110);
  state.players.forEach((player, index) => {
    ctx.fillText(
      `P${index + 1}: ${player.actionState.name} (${player.position.x.toFixed(1)}, ${player.position.y.toFixed(1)})`,
      24,
      134 + index * 18,
    );
  });
  ctx.restore();
}

function drawPlayer(ctx: CanvasRenderingContext2D, stage: StageDefinition, player: PlayerState): void {
  const character = getCharacter(player.character);
  const screen = toScreen(stage, player.position);
  ctx.save();
  ctx.translate(screen.x, screen.y);
  ctx.scale(player.face, 1);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 18, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = character.color;
  ctx.strokeStyle = '#111';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-18, -58, 36, 58, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = character.accent;
  ctx.beginPath();
  ctx.arc(0, -70, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#111';
  ctx.beginPath();
  ctx.arc(7, -74, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawSurface(
  ctx: CanvasRenderingContext2D,
  stage: StageDefinition,
  start: Vec2,
  end: Vec2,
  color: string,
  width: number,
): void {
  const a = toScreen(stage, start);
  const b = toScreen(stage, end);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.stroke();
}

function formatTimer(seconds: number): string {
  const whole = Math.max(0, Math.ceil(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${rest.toString().padStart(2, '0')}`;
}
