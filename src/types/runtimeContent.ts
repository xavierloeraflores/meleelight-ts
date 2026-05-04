export type AnimationPolygon = Int16Array;
export type AnimationFrame = AnimationPolygon[];
export type Animation = AnimationFrame[];
export type AnimationSet = Record<string, Animation>;
export type CharacterAnimationSets = AnimationSet[];

export type RuntimeInput = any;
export type ActionHandler = (
  playerSlot: number,
  input?: RuntimeInput,
  ...args: any[]
) => any;

export interface ActionStateInput {
  name: string;
  canEdgeCancel?: boolean;
  canBeGrabbed?: boolean;
  airborneState?: string;
  init: ActionHandler;
  main?: ActionHandler;
  interrupt?: ActionHandler;
  land?: ActionHandler;
  onPlayerHit?: ActionHandler;
  onWallCollide?: ActionHandler;
  onClank?: ActionHandler;
  setVelocities?: any;
  posOffset?: any;
  [key: string]: any;
}

export type ActionState = ActionStateInput & {
  main: ActionHandler;
  interrupt: ActionHandler;
  land: ActionHandler;
  onPlayerHit: ActionHandler;
  onWallCollide: ActionHandler;
  onClank: ActionHandler;
  setVelocities: any;
  posOffset: any;
};

export type MoveSet = Record<string, ActionState>;

export function defineActionState(state: ActionStateInput & ThisType<ActionState>): ActionState {
  return state as ActionState;
}

export function defineMoveSet(moves: MoveSet): MoveSet {
  return moves;
}

declare global {
  interface Window {
    animations: CharacterAnimationSets;
    start?: () => void;
    offlineMode?: boolean;
    $?: unknown;
  }
}
