import type { GameMode, InputBuffer, InputFrame, PlayerSlot } from '@/types/domain';
import { clamp } from '@/platform/dom';

export type KeyMap = {
  lstick: {
    up: [number, number];
    right: [number, number];
    left: [number, number];
    down: [number, number];
    ranges: [number, number, number, number];
    modifiers: Array<[number, number, number]>;
  };
  cstick: {
    up: [number, number];
    right: [number, number];
    left: [number, number];
    down: [number, number];
    ranges: [number, number, number, number];
  };
  shoulders: {
    lAnalog: [number, number];
    rAnalog: [number, number];
    ranges: [number, number];
    modifiers: Array<[number, number, number]>;
  };
  a: [number, number];
  b: [number, number];
  x: [number, number];
  y: [number, number];
  z: [number, number];
  l: [number, number];
  r: [number, number];
  s: [number, number];
  du: [number];
  dr: [number];
  dd: [number];
  dl: [number];
};

export const keyMap: KeyMap = {
  lstick: {
    up: [87, 0],
    right: [68, 0],
    left: [65, 0],
    down: [83, 0],
    ranges: [1, 1, 1, 1],
    modifiers: [
      [32, 0.7, 0.7],
      [0, 0.5, 0.5],
      [0, 0.5, 0.5],
      [0, 0.5, 0.5],
      [0, 0.5, 0.5],
    ],
  },
  cstick: {
    up: [38, 0],
    right: [39, 0],
    left: [37, 0],
    down: [40, 0],
    ranges: [1, 1, 1, 1],
  },
  shoulders: {
    lAnalog: [111, 0],
    rAnalog: [106, 0],
    ranges: [1, 1],
    modifiers: [
      [0, 0.5, 0.5],
      [0, 0.5, 0.5],
      [0, 0.5, 0.5],
      [0, 0.5, 0.5],
      [0, 0.5, 0.5],
    ],
  },
  a: [76, 101],
  b: [75, 100],
  x: [186, 102],
  y: [79, 104],
  z: [192, 107],
  l: [73, 103],
  r: [80, 105],
  s: [219, 109],
  du: [71],
  dr: [78],
  dd: [66],
  dl: [86],
};

export class InputManager {
  private readonly keys = new Map<number, boolean>();

  attach(): void {
    document.addEventListener('keydown', (event) => {
      this.keys.set(event.keyCode, true);
      if (this.shouldPreventDefault(event.keyCode)) {
        event.preventDefault();
      }
    });
    document.addEventListener('keyup', (event) => {
      this.keys.set(event.keyCode, false);
      if (this.shouldPreventDefault(event.keyCode)) {
        event.preventDefault();
      }
    });
  }

  poll(gameMode: GameMode, frameByFrame: boolean): InputFrame {
    return pollKeyboardInputs(gameMode, frameByFrame, this.keys);
  }

  isPressed(code: number): boolean {
    return this.keys.get(code) === true;
  }

  private shouldPreventDefault(code: number): boolean {
    return [32, 37, 38, 39, 40].includes(code);
  }
}

export function nullInput(): InputFrame {
  return {
    a: false,
    b: false,
    x: false,
    y: false,
    z: false,
    l: false,
    r: false,
    s: false,
    du: false,
    dl: false,
    dr: false,
    dd: false,
    lA: 0,
    rA: 0,
    lsX: 0,
    lsY: 0,
    csX: 0,
    csY: 0,
    rawX: 0,
    rawY: 0,
    rawcsX: 0,
    rawcsY: 0,
  };
}

export function nullInputs(length = 8): InputBuffer {
  return Array.from({ length }, () => nullInput());
}

export function deaden(value: number, deadzone = 0.28): number {
  return Math.abs(value) < deadzone ? 0 : value;
}

export function meleeRound(value: number): number {
  return Math.round(80 * value) / 80;
}

export function tasRescale(x: number, y: number, isDeadzoned = false): [number, number] {
  const normalized = retractUnitVector([meleeRound(x), meleeRound(y)]);
  if (!isDeadzoned) {
    return normalized;
  }
  return [deaden(normalized[0]), deaden(normalized[1])];
}

export function createInputBuffers(): Record<PlayerSlot, InputBuffer> {
  return {
    0: nullInputs(),
    1: nullInputs(),
    2: nullInputs(),
    3: nullInputs(),
  };
}

function pollKeyboardInputs(
  gameMode: GameMode,
  frameByFrame: boolean,
  keys: Map<number, boolean>,
): InputFrame {
  const input = nullInput();
  const activeGameplay = gameMode === 3 || gameMode === 5;
  const stickR = activeGameplay ? keyMap.lstick.ranges[1] : 1;
  const stickL = activeGameplay ? keyMap.lstick.ranges[2] : 1;
  const stickU = activeGameplay ? keyMap.lstick.ranges[0] : 1;
  const stickD = activeGameplay ? keyMap.lstick.ranges[3] : 1;

  let lstickX = pressed(keys, keyMap.lstick.right)
    ? pressed(keys, keyMap.lstick.left)
      ? 0
      : stickR
    : pressed(keys, keyMap.lstick.left)
      ? -stickL
      : 0;
  let lstickY = pressed(keys, keyMap.lstick.up)
    ? pressed(keys, keyMap.lstick.down)
      ? 0
      : stickU
    : pressed(keys, keyMap.lstick.down)
      ? -stickD
      : 0;

  let lAnalog = pressed(keys, keyMap.shoulders.lAnalog) ? keyMap.shoulders.ranges[0] : 0;
  let rAnalog = pressed(keys, keyMap.shoulders.rAnalog) ? keyMap.shoulders.ranges[1] : 0;

  if (activeGameplay) {
    for (const modifier of keyMap.lstick.modifiers) {
      if (modifier[0] !== 0 && keys.get(modifier[0])) {
        lstickX *= modifier[1];
        lstickY *= modifier[2];
      }
    }
    for (const modifier of keyMap.shoulders.modifiers) {
      if (modifier[0] !== 0 && keys.get(modifier[0])) {
        lAnalog *= modifier[1];
        rAnalog *= modifier[2];
      }
    }
  }

  const cstickX = pressed(keys, keyMap.cstick.right)
    ? pressed(keys, keyMap.cstick.left)
      ? 0
      : 1
    : pressed(keys, keyMap.cstick.left)
      ? -1
      : 0;
  const cstickY = pressed(keys, keyMap.cstick.up)
    ? pressed(keys, keyMap.cstick.down)
      ? 0
      : 1
    : pressed(keys, keyMap.cstick.down)
      ? -1
      : 0;

  const [rescaledX, rescaledY] = tasRescale(clamp(lstickX, -1, 1), clamp(lstickY, -1, 1), true);
  const [rescaledCsX, rescaledCsY] = tasRescale(cstickX, cstickY, true);
  input.lsX = rescaledX;
  input.lsY = rescaledY;
  input.rawX = rescaledX;
  input.rawY = rescaledY;
  input.csX = rescaledCsX;
  input.csY = rescaledCsY;
  input.rawcsX = rescaledCsX;
  input.rawcsY = rescaledCsY;
  input.lA = clamp(lAnalog, 0, 1);
  input.rA = clamp(rAnalog, 0, 1);
  input.s = pressed(keys, keyMap.s);
  input.x = pressed(keys, keyMap.x);
  input.a = pressed(keys, keyMap.a);
  input.b = pressed(keys, keyMap.b);
  input.y = pressed(keys, keyMap.y);
  input.r = pressed(keys, keyMap.r);
  input.l = pressed(keys, keyMap.l);
  input.z = pressed(keys, keyMap.z);
  input.dl = keys.get(keyMap.dl[0]) === true;
  input.dd = keys.get(keyMap.dd[0]) === true;
  input.dr = keys.get(keyMap.dr[0]) === true;
  input.du = keys.get(keyMap.du[0]) === true;

  if (!frameByFrame && gameMode !== 4 && gameMode !== 14 && input.z) {
    input.lA = Math.max(input.lA, 0.35);
    input.a = true;
  }
  if (input.l) {
    input.lA = 1;
  }
  if (input.r) {
    input.rA = 1;
  }
  return input;
}

function pressed(keys: Map<number, boolean>, codes: readonly number[]): boolean {
  return codes.some((code) => code !== 0 && keys.get(code) === true);
}

function retractUnitVector([x, y]: [number, number]): [number, number] {
  const length = Math.hypot(x, y);
  if (length <= 1) {
    return [x, y];
  }
  return [x / length, y / length];
}
