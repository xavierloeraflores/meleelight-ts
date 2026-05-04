import { AudioManager } from '@/audio';
import { nextCharacter } from '@/characters';
import { createGameState, resetMatchState } from '@/game/state';
import { InputManager, nullInput } from '@/input';
import { drawMenu, nextMenuMode } from '@/menus';
import { RoomClient } from '@/network/client';
import { stepPhysics } from '@/physics';
import {
  clearDynamicLayers,
  createRenderer,
  drawBackground,
  drawDebug,
  drawOverlay,
  drawPlayers,
  drawStage,
  resizeCanvases,
  type Renderer,
} from '@/render/canvas';
import { loadReplayFromFile } from '@/replay';
import { getStage } from '@/stages';
import { tickTargetTimer } from '@/target';
import { byId, maybeById, on, setDisplay, setText, toggleDisplay } from '@/platform/dom';
import type { GameMode, InputFrame, PlayerSlot, RoomServerMessage } from '@/types/domain';

export class MeleeLightApp {
  readonly state = createGameState();
  private readonly input = new InputManager();
  private readonly audio = new AudioManager();
  private readonly roomClient = new RoomClient({
    onMessage: (message) => this.handleRoomMessage(message),
    onStatus: (status) => this.updateConnectionStatus(status),
  });
  private renderer?: Renderer;
  private gameLoopId?: number;
  private renderLoopId?: number;
  private lastRenderTime = performance.now();
  private renderMs = 0;
  private logicMs = 0;

  start(): void {
    this.input.attach();
    this.renderer = createRenderer();
    this.bindDom();
    resizeCanvases(this.renderer);
    this.hideInitialPopovers();
    this.removeLoadScreen();
    this.audio.playMusic('menu');
    this.gameLoopId = window.setInterval(() => this.gameTick(), 1000 / 60);
    const render = () => {
      this.renderTick();
      this.renderLoopId = window.requestAnimationFrame(render);
    };
    render();
  }

  stop(): void {
    if (this.gameLoopId !== undefined) {
      window.clearInterval(this.gameLoopId);
    }
    if (this.renderLoopId !== undefined) {
      window.cancelAnimationFrame(this.renderLoopId);
    }
    this.roomClient.close();
  }

  changeMode(mode: GameMode): void {
    this.state.mode = mode;
    if (mode === 3) {
      this.startVersusGame();
    } else if (mode === 5) {
      this.startTargetGame();
    }
  }

  private gameTick(): void {
    const start = performance.now();
    const input = this.input.poll(this.state.mode, this.state.frameByFrame);
    this.pushInput(0, input);
    this.handleGlobalInput(input);

    if (this.state.playing && !this.state.paused) {
      if (this.state.startTimer > 0) {
        this.state.startTimer -= 1 / 60;
      } else {
        stepPhysics(this.state, [input, nullInput(), nullInput(), nullInput()]);
        tickTargetTimer(this.state);
        if (this.state.mode === 3) {
          this.state.matchTimer = Math.max(0, this.state.matchTimer - 1 / 60);
          if (this.state.matchTimer === 0) {
            this.finishGame();
          }
        }
      }
      this.state.frame++;
    }
    this.syncDebugDom();
    this.logicMs = performance.now() - start;
  }

  private renderTick(): void {
    if (!this.renderer) {
      return;
    }
    const start = performance.now();
    const renderer = this.renderer;
    clearDynamicLayers(renderer);
    if (this.state.mode === 3 || this.state.mode === 5) {
      drawBackground(renderer, this.state);
      drawStage(renderer, this.state);
      drawPlayers(renderer, this.state);
      drawOverlay(renderer, this.state);
      drawDebug(renderer, this.state);
    } else {
      drawMenu(renderer.contexts.UI, this.state);
    }
    this.renderMs = performance.now() - start;
    this.updateFrameStats(start);
  }

  private bindDom(): void {
    window.addEventListener('resize', () => this.renderer && resizeCanvases(this.renderer));
    document.body.addEventListener(
      'pointerdown',
      () => {
        this.audio.unlock();
      },
      { once: true },
    );
    on('keyboardButton', 'click', () => toggleDisplay('keyboardControlsImg'));
    on('controllerButton', 'click', () => toggleDisplay('controllerSupportContainer'));
    on('effectsButton', 'click', () => {
      this.state.showEffects = !this.state.showEffects;
      setText('effectsButtonEdit', this.state.showEffects ? 'ON' : 'OFF');
    });
    on('fpsButton', 'click', () => {
      this.state.fpsCap = this.state.fpsCap === 60 ? 30 : 60;
      setText('fpsButtonEdit', this.state.fpsCap);
    });
    on('alphaButton', 'click', () => {
      this.state.alphaEnabled = !this.state.alphaEnabled;
      setText('alphaButtonEdit', this.state.alphaEnabled ? 'ON' : 'OFF');
      for (const canvas of document.querySelectorAll<HTMLCanvasElement>('.gameCanvas')) {
        canvas.style.imageRendering = this.state.alphaEnabled ? 'auto' : 'pixelated';
      }
    });
    on('debugButton', 'click', () => {
      this.state.showDebug = !this.state.showDebug;
      setText('debugButtonEdit', this.state.showDebug ? 'ON' : 'OFF');
      setDisplay('debug', this.state.showDebug ? 'block' : 'none');
      setDisplay('players', this.state.showDebug ? 'block' : 'none');
    });
    on('hideButton', 'click', () => toggleDisplay('topButtonContainer'));
    on('fullscreenButton', 'click', () => {
      if (document.fullscreenElement) {
        void document.exitFullscreen();
      } else {
        void document.documentElement.requestFullscreen();
      }
    });
    on('joinServer', 'click', () => this.joinRoom());
    on('spectate', 'click', () => this.spectateRoom());
    on('lanIP', 'click', () => {
      const host = window.prompt("Host's IP ADDRESS (enter nothing or localhost to be host):", 'localhost');
      if (host !== null) {
        localStorage.setItem('lastLANIP', host || 'localhost');
        (byId<HTMLInputElement>('lanIP')).value = host || 'localhost';
      }
    });
    on('replay', 'change', (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (file) {
        void this.loadReplay(file);
      }
    });

    document.querySelectorAll<HTMLElement>('.layer').forEach((layer) => {
      layer.addEventListener('click', () => this.toggleLayer(layer.id));
    });

    ['america', 'europe', 'localGame'].forEach((id) => {
      on(id, 'click', () => {
        localStorage.setItem('pickedServer', id === 'localGame' ? 'lan' : id);
      });
    });
  }

  private handleGlobalInput(input: InputFrame): void {
    if (input.s && (this.state.mode === 3 || this.state.mode === 5)) {
      this.state.paused = !this.state.paused;
      this.audio.playSfx('pause');
    }
    if (this.state.mode !== 3 && this.state.mode !== 5 && (input.a || input.s)) {
      const next = nextMenuMode(this.state.mode);
      if (next !== this.state.mode) {
        this.audio.playSfx('menuSelect');
        this.changeMode(next);
      }
    }
    if (this.state.mode === 2) {
      if (input.lsX > 0.65 || input.csX > 0.65) {
        this.state.players[0].character = nextCharacter(this.state.players[0].character, 1);
      } else if (input.lsX < -0.65 || input.csX < -0.65) {
        this.state.players[0].character = nextCharacter(this.state.players[0].character, -1);
      }
    }
    if (this.state.mode === 6) {
      if (input.lsX > 0.65 || input.csX > 0.65) {
        this.state.selectedStage = (this.state.selectedStage + 1) % 6;
      } else if (input.lsX < -0.65 || input.csX < -0.65) {
        this.state.selectedStage = (this.state.selectedStage + 5) % 6;
      }
    }
  }

  private startVersusGame(): void {
    this.state.mode = 3;
    this.state.players[0].kind = 'human';
    this.state.players[1].kind = this.state.players[1].kind === 'empty' ? 'cpu' : this.state.players[1].kind;
    const stage = getStage(this.state.selectedStage);
    for (const player of this.state.players) {
      if (player.kind !== 'empty') {
        const spawn = stage.startingPoints[player.slot] ?? stage.startingPoints[0];
        player.position = { ...spawn };
        player.face = stage.startingFace[player.slot] ?? 1;
      }
    }
    resetMatchState(this.state);
    this.audio.playSfx('ready');
    this.audio.playMusic(stage.music as Parameters<AudioManager['playMusic']>[0]);
  }

  private startTargetGame(): void {
    this.state.mode = 5;
    this.state.players[0].kind = 'human';
    this.state.players.slice(1).forEach((player) => (player.kind = 'empty'));
    resetMatchState(this.state);
    this.audio.playMusic('targettest');
  }

  private finishGame(): void {
    this.state.playing = false;
    this.audio.playSfx(this.state.mode === 5 ? 'complete' : 'game');
    window.setTimeout(() => {
      this.state.mode = this.state.mode === 5 ? 7 : 2;
      this.audio.playMusic('menu');
    }, 1200);
  }

  private pushInput(slot: PlayerSlot, input: InputFrame): void {
    const buffer = this.state.inputBuffers[slot];
    buffer.unshift(input);
    buffer.splice(8);
  }

  private toggleLayer(id: string): void {
    if (!this.renderer) {
      return;
    }
    const map = {
      layer1: ['BG1', 'background1Canvas'],
      layer2: ['BG2', 'background2Canvas'],
      layer3: ['FG1', 'foreground1Canvas'],
      layer4: ['FG2', 'foreground2Canvas'],
      layer5: ['UI', 'uiCanvas'],
    } as const;
    const entry = map[id as keyof typeof map];
    if (!entry) {
      return;
    }
    const [key, canvasId] = entry;
    this.renderer.layerSwitches[key] = !this.renderer.layerSwitches[key];
    toggleDisplay(canvasId);
    maybeById(id)?.classList.toggle('layerOn');
  }

  private joinRoom(): void {
    const roomId = byId<HTMLInputElement>('mpcode').value || window.prompt("Host's room ID:") || '';
    if (!roomId) {
      this.roomClient.connect();
      this.roomClient.send({ type: 'create_room', playerName: 'Player' });
      return;
    }
    this.roomClient.send({ type: 'join_room', roomId, playerName: 'Player' });
  }

  private spectateRoom(): void {
    const roomId = window.prompt("Host's room ID:");
    if (roomId) {
      this.roomClient.send({ type: 'spectate_room', roomId });
    }
  }

  private handleRoomMessage(message: RoomServerMessage): void {
    if (message.type === 'room_created' || message.type === 'room_joined') {
      byId<HTMLInputElement>('mpcode').value = message.roomId;
    }
    if (message.type === 'char_selection') {
      this.state.players[message.slot].character = message.character;
    }
    if (message.type === 'game_mode') {
      this.state.mode = message.mode;
    }
    if (message.type === 'stage_sync' || message.type === 'start_game') {
      this.state.selectedStage = message.stage;
    }
    if (message.type === 'input_frame') {
      this.pushInput(message.slot, message.input);
    }
  }

  private updateConnectionStatus(status: string): void {
    const button = maybeById<HTMLButtonElement>('connstatus');
    if (!button) {
      return;
    }
    button.style.backgroundColor =
      status === 'open' ? 'green' : status === 'connecting' ? 'yellow' : status === 'error' ? 'red' : 'gray';
    button.value = status;
    button.textContent = status;
  }

  private async loadReplay(file: File): Promise<void> {
    const replay = await loadReplayFromFile(file);
    this.state.selectedStage = replay.selectedStage;
    replay.characterSelections.forEach((character, index) => {
      if (this.state.players[index]) {
        this.state.players[index].character = character;
      }
    });
    this.changeMode(3);
  }

  private syncDebugDom(): void {
    this.state.players.forEach((player, index) => {
      setText(`actState${index}`, player.actionState.name);
      setText(`stateNum${index}`, player.actionState.frame);
      setText(`face${index}`, player.face);
      setText(`velocityX${index}`, player.velocity.x.toFixed(2));
      setText(`velocityY${index}`, player.velocity.y.toFixed(2));
      setText(`kvelocityX${index}`, player.knockbackVelocity.x.toFixed(2));
      setText(`kvelocityY${index}`, player.knockbackVelocity.y.toFixed(2));
      setText(`pvelocityX${index}`, player.position.x.toFixed(2));
      setText(`pvelocityY${index}`, player.position.y.toFixed(2));
      const input = this.state.inputBuffers[player.slot][0] ?? nullInput();
      setText(`lsAxisX${index}`, input.lsX.toFixed(2));
      setText(`lsAxisY${index}`, input.lsY.toFixed(2));
      setText(`csAxisX${index}`, input.csX.toFixed(2));
      setText(`csAxisY${index}`, input.csY.toFixed(2));
      setText(`lAnalog${index}`, input.lA.toFixed(2));
      setText(`rAnalog${index}`, input.rA.toFixed(2));
    });
    setText('renderAvg', this.renderMs.toFixed(1));
    setText('gamelogicAvg', this.logicMs.toFixed(1));
  }

  private updateFrameStats(renderStart: number): void {
    const now = performance.now();
    const fps = Math.round(1000 / Math.max(1, now - this.lastRenderTime));
    this.lastRenderTime = renderStart;
    setText('framerateCurrent', fps);
  }

  private hideInitialPopovers(): void {
    [
      'keyboardControlsImg',
      'controllerSupportContainer',
      'debug',
      'players',
      'layerDropdown',
      'keyboardPrompt',
    ].forEach((id) => setDisplay(id, 'none'));
  }

  private removeLoadScreen(): void {
    const loadScreen = maybeById('loadScreen');
    if (loadScreen) {
      loadScreen.remove();
    }
  }
}
