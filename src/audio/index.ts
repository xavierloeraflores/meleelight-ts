import { Howl, Howler } from 'howler';

export type MusicTrack =
  | 'menu'
  | 'battlefield'
  | 'yStory'
  | 'pStadium'
  | 'dreamland'
  | 'fod'
  | 'finald'
  | 'targettest';

type SpriteTrack = {
  howl: Howl;
  start: string;
  loop: string;
};

export class AudioManager {
  private readonly tracks: Record<MusicTrack, SpriteTrack>;
  private readonly sfx: Record<string, Howl>;
  private current?: SpriteTrack;
  private unlocked = false;

  constructor() {
    this.tracks = {
      menu: this.music('/music/menu.ogg', 'menuStart', 'menuLoop', [0, 7425], [7425, 173500]),
      battlefield: this.music('/music/battlefield.ogg', 'battlefieldStart', 'battlefieldLoop', [0, 12366], [12366, 184256]),
      yStory: this.music('/music/yStory.ogg', 'yStoryStart', 'yStoryLoop', [0, 2957], [2957, 252182]),
      pStadium: this.music('/music/pStadium.ogg', 'pStadiumStart', 'pStadiumLoop', [0, 1], [0, 219496]),
      dreamland: this.music('/music/dreamland.ogg', 'dreamlandStart', 'dreamlandLoop', [0, 16320], [16320, 194782]),
      fod: this.music('/music/fod.ogg', 'fodStart', 'fodLoop', [21320, 1], [21320, 310782]),
      finald: this.music('/music/finald.ogg', 'finaldStart', 'finaldLoop', [15000, 1], [15000, 210000]),
      targettest: this.music('/music/targettest.ogg', 'targettestStart', 'targettestLoop', [0, 1], [0, 224459]),
    };
    this.sfx = {
      menuBack: new Howl({ src: ['/sfx/menu-back.wav'], volume: 0.55 }),
      menuForward: new Howl({ src: ['/sfx/menu-forward.wav'], volume: 0.55 }),
      menuSelect: new Howl({ src: ['/sfx/menu-select.wav'], volume: 0.65 }),
      ready: new Howl({ src: ['/sfx/ready.wav'], volume: 0.65 }),
      go: new Howl({ src: ['/sfx/go.wav'], volume: 0.7 }),
      game: new Howl({ src: ['/sfx/game.wav'], volume: 0.75 }),
      jump: new Howl({ src: ['/sfx/jump.wav'], volume: 0.35 }),
      land: new Howl({ src: ['/sfx/land.wav'], volume: 0.35 }),
      pause: new Howl({ src: ['/sfx/pause.wav'], volume: 0.5 }),
      complete: new Howl({ src: ['/sfx/complete.wav'], volume: 0.75 }),
      failure: new Howl({ src: ['/sfx/failure.wav'], volume: 0.75 }),
    };
  }

  unlock(): void {
    if (this.unlocked) {
      return;
    }
    this.unlocked = true;
    Howler.autoUnlock = true;
  }

  playMusic(track: MusicTrack): void {
    this.unlock();
    const next = this.tracks[track];
    if (this.current === next && next.howl.playing()) {
      return;
    }
    this.stopMusic();
    this.current = next;
    next.howl.play(next.start);
  }

  stopMusic(): void {
    if (this.current) {
      this.current.howl.stop();
    }
    this.current = undefined;
  }

  setMasterVolume(value: number): void {
    Howler.volume(Math.min(1, Math.max(0, value)));
  }

  playSfx(name: keyof AudioManager['sfx']): void {
    this.unlock();
    this.sfx[name]?.play();
  }

  private music(
    src: string,
    start: string,
    loop: string,
    startSprite: [number, number],
    loopSprite: [number, number],
  ): SpriteTrack {
    const howl = new Howl({
      src: [src],
      volume: 0.65,
      html5: true,
      sprite: {
        [start]: startSprite,
        [loop]: loopSprite,
      },
      onend: () => {
        if (this.current?.howl === howl) {
          howl.play(loop);
        }
      },
    });
    return { howl, start, loop };
  }
}
