export type CharacterId = 0 | 1 | 2 | 3 | 4;
export type PlayerSlot = 0 | 1 | 2 | 3;
export type PlayerKind = 'empty' | 'human' | 'cpu' | 'network';
export type GameMode =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 20;

export type Vec2 = {
  x: number;
  y: number;
};

export type Box2 = {
  min: Vec2;
  max: Vec2;
};

export type InputFrame = {
  a: boolean;
  b: boolean;
  x: boolean;
  y: boolean;
  z: boolean;
  l: boolean;
  r: boolean;
  s: boolean;
  du: boolean;
  dl: boolean;
  dr: boolean;
  dd: boolean;
  lA: number;
  rA: number;
  lsX: number;
  lsY: number;
  csX: number;
  csY: number;
  rawX: number;
  rawY: number;
  rawcsX: number;
  rawcsY: number;
};

export type InputBuffer = InputFrame[];

export type ActionState = {
  name: string;
  frame: number;
  cancellable: boolean;
  grounded: boolean;
};

export type PlayerState = {
  slot: PlayerSlot;
  kind: PlayerKind;
  character: CharacterId;
  tag: string;
  palette: number;
  stocks: number;
  percent: number;
  position: Vec2;
  velocity: Vec2;
  knockbackVelocity: Vec2;
  face: 1 | -1;
  grounded: boolean;
  actionState: ActionState;
};

export type StageSurface = [Vec2, Vec2];

export type StageDefinition = {
  id: string;
  name: string;
  icon: string;
  music: string;
  scale: number;
  offset: Vec2;
  ground: StageSurface[];
  platforms: StageSurface[];
  startingPoints: Vec2[];
  startingFace: Array<1 | -1>;
  respawnPoints: Vec2[];
  blastzone: Box2;
};

export type GameSettings = {
  turbo: boolean;
  lCancelType: 0 | 1 | 2;
  blastzoneWrapping: boolean;
  flashOnLCancel: boolean;
  dustLessPerfectWavedash: boolean;
  phantomThreshold: number;
  everyCharWallJump: boolean;
  tapJumpOff: boolean[];
};

export type GameState = {
  mode: GameMode;
  frame: number;
  playing: boolean;
  paused: boolean;
  frameByFrame: boolean;
  showDebug: boolean;
  showEffects: boolean;
  alphaEnabled: boolean;
  fpsCap: 30 | 60;
  ports: number;
  selectedStage: number;
  matchTimer: number;
  startTimer: number;
  targetTimer: number;
  players: PlayerState[];
  settings: GameSettings;
  inputBuffers: Record<PlayerSlot, InputBuffer>;
};

export type ReplayFrameV1 = {
  frame: number;
  inputs: Partial<Record<PlayerSlot, InputFrame>>;
  players: Array<Pick<PlayerState, 'slot' | 'position' | 'velocity' | 'actionState'>>;
};

export type ReplayFileV1 = {
  version: 1;
  createdAt: string;
  stageId: string;
  selectedStage: number;
  characterSelections: CharacterId[];
  playerKinds: PlayerKind[];
  frames: ReplayFrameV1[];
};

export type RoomId = string;

export type RoomClientMessage =
  | { type: 'create_room'; playerName?: string }
  | { type: 'join_room'; roomId: RoomId; playerName?: string }
  | { type: 'spectate_room'; roomId: RoomId }
  | { type: 'player_status'; roomId: RoomId; player: PlayerState }
  | { type: 'char_selection'; roomId: RoomId; slot: PlayerSlot; character: CharacterId }
  | { type: 'game_mode'; roomId: RoomId; mode: GameMode }
  | { type: 'start_game'; roomId: RoomId; stage: number }
  | { type: 'tag'; roomId: RoomId; slot: PlayerSlot; tag: string }
  | { type: 'input_frame'; roomId: RoomId; slot: PlayerSlot; frame: number; input: InputFrame }
  | { type: 'state_patch'; roomId: RoomId; frame: number; patch: Partial<GameState> }
  | { type: 'stage_sync'; roomId: RoomId; stage: number }
  | { type: 'ping'; id: string };

export type RoomServerMessage =
  | { type: 'room_created'; roomId: RoomId; clientId: string }
  | { type: 'room_joined'; roomId: RoomId; clientId: string; spectator: boolean }
  | { type: 'room_snapshot'; roomId: RoomId; players: PlayerState[]; stage: number; mode: GameMode }
  | { type: 'peer_joined'; roomId: RoomId; clientId: string; spectator: boolean }
  | { type: 'peer_left'; roomId: RoomId; clientId: string }
  | { type: 'player_status'; roomId: RoomId; player: PlayerState }
  | { type: 'char_selection'; roomId: RoomId; slot: PlayerSlot; character: CharacterId }
  | { type: 'game_mode'; roomId: RoomId; mode: GameMode }
  | { type: 'start_game'; roomId: RoomId; stage: number }
  | { type: 'tag'; roomId: RoomId; slot: PlayerSlot; tag: string }
  | { type: 'input_frame'; roomId: RoomId; slot: PlayerSlot; frame: number; input: InputFrame }
  | { type: 'state_patch'; roomId: RoomId; frame: number; patch: Partial<GameState> }
  | { type: 'stage_sync'; roomId: RoomId; stage: number }
  | { type: 'pong'; id: string; now: number }
  | { type: 'error'; message: string; code: string };
