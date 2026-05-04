import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { join, normalize, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { WebSocketServer, type WebSocket } from 'ws';
import type {
  GameMode,
  PlayerState,
  RoomClientMessage,
  RoomId,
  RoomServerMessage,
} from '../src/types/domain';

type Client = {
  id: string;
  socket: WebSocket;
  roomId?: RoomId;
  spectator: boolean;
};

type Room = {
  id: RoomId;
  clients: Set<Client>;
  players: Map<number, PlayerState>;
  stage: number;
  mode: GameMode;
};

const host = process.env.ML_ROOM_HOST ?? '0.0.0.0';
const port = Number(process.env.ML_ROOM_PORT ?? process.env.PORT ?? 5000);
const root = process.cwd();
const staticRoot = existsSync(join(root, 'dist')) ? join(root, 'dist') : root;
const rooms = new Map<RoomId, Room>();
const clients = new Map<WebSocket, Client>();

const server = createServer(handleHttp);
const wss = new WebSocketServer({ server, path: '/rooms' });

wss.on('connection', (socket) => {
  const client: Client = { id: randomUUID(), socket, spectator: false };
  clients.set(socket, client);
  socket.on('message', (raw) => handleSocketMessage(client, raw));
  socket.on('close', () => disconnect(client));
  send(client, { type: 'pong', id: 'hello', now: Date.now() });
});

server.listen(port, host, () => {
  console.log(`Melee Light room/static server listening on http://${host}:${port}`);
});

function handleHttp(req: IncomingMessage, res: ServerResponse): void {
  if (req.url === '/healthz') {
    res.writeHead(200, { 'content-type': 'application/json' });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  const pathname = url.pathname === '/' ? '/index.html' : url.pathname;
  const filePath = safeResolve(staticRoot, pathname);
  if (!filePath || !existsSync(filePath) || statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'content-type': 'text/plain' });
    res.end('Not found');
    return;
  }
  res.writeHead(200, { 'content-type': mime(filePath) });
  createReadStream(filePath).pipe(res);
}

function handleSocketMessage(client: Client, raw: WebSocket.RawData): void {
  let message: RoomClientMessage;
  try {
    message = JSON.parse(String(raw)) as RoomClientMessage;
  } catch {
    send(client, { type: 'error', message: 'Invalid JSON message', code: 'invalid_json' });
    return;
  }

  if (message.type === 'ping') {
    send(client, { type: 'pong', id: message.id, now: Date.now() });
    return;
  }

  if (message.type === 'create_room') {
    const room = createRoom();
    joinRoom(client, room, false);
    send(client, { type: 'room_created', roomId: room.id, clientId: client.id });
    return;
  }

  if (message.type === 'join_room' || message.type === 'spectate_room') {
    const room = rooms.get(message.roomId) ?? createRoom(message.roomId);
    joinRoom(client, room, message.type === 'spectate_room');
    send(client, {
      type: 'room_joined',
      roomId: room.id,
      clientId: client.id,
      spectator: message.type === 'spectate_room',
    });
    send(client, {
      type: 'room_snapshot',
      roomId: room.id,
      players: [...room.players.values()],
      stage: room.stage,
      mode: room.mode,
    });
    broadcast(room, client, {
      type: 'peer_joined',
      roomId: room.id,
      clientId: client.id,
      spectator: message.type === 'spectate_room',
    });
    return;
  }

  const room = 'roomId' in message ? rooms.get(message.roomId) : undefined;
  if (!room) {
    send(client, { type: 'error', message: 'Room not found', code: 'room_not_found' });
    return;
  }

  switch (message.type) {
    case 'player_status':
      room.players.set(message.player.slot, message.player);
      broadcast(room, client, message);
      break;
    case 'char_selection':
      patchPlayer(room, message.slot, (player) => (player.character = message.character));
      broadcast(room, client, message);
      break;
    case 'game_mode':
      room.mode = message.mode;
      broadcast(room, client, message);
      break;
    case 'start_game':
      room.stage = message.stage;
      room.mode = 3;
      broadcast(room, client, message);
      break;
    case 'tag':
      patchPlayer(room, message.slot, (player) => (player.tag = message.tag));
      broadcast(room, client, message);
      break;
    case 'input_frame':
    case 'state_patch':
      broadcast(room, client, message);
      break;
    case 'stage_sync':
      room.stage = message.stage;
      broadcast(room, client, message);
      break;
    default:
      send(client, { type: 'error', message: 'Unsupported message', code: 'unsupported_message' });
  }
}

function createRoom(id = makeRoomId()): Room {
  const room: Room = { id, clients: new Set(), players: new Map(), stage: 0, mode: 1 };
  rooms.set(id, room);
  return room;
}

function joinRoom(client: Client, room: Room, spectator: boolean): void {
  if (client.roomId) {
    const previous = rooms.get(client.roomId);
    previous?.clients.delete(client);
  }
  client.roomId = room.id;
  client.spectator = spectator;
  room.clients.add(client);
}

function disconnect(client: Client): void {
  clients.delete(client.socket);
  if (!client.roomId) {
    return;
  }
  const room = rooms.get(client.roomId);
  if (!room) {
    return;
  }
  room.clients.delete(client);
  broadcast(room, client, { type: 'peer_left', roomId: room.id, clientId: client.id });
  if (room.clients.size === 0) {
    rooms.delete(room.id);
  }
}

function send(client: Client, message: RoomServerMessage): void {
  if (client.socket.readyState === client.socket.OPEN) {
    client.socket.send(JSON.stringify(message));
  }
}

function broadcast(room: Room, sender: Client, message: RoomServerMessage | RoomClientMessage): void {
  const payload = JSON.stringify(message);
  for (const client of room.clients) {
    if (client !== sender && client.socket.readyState === client.socket.OPEN) {
      client.socket.send(payload);
    }
  }
}

function patchPlayer(room: Room, slot: number, update: (player: PlayerState) => void): void {
  const player = room.players.get(slot);
  if (player) {
    update(player);
  }
}

function makeRoomId(): RoomId {
  return randomUUID().split('-')[0].toUpperCase();
}

function safeResolve(base: string, pathname: string): string | null {
  const decoded = decodeURIComponent(pathname);
  const target = resolve(base, `.${normalize(decoded)}`);
  return target.startsWith(resolve(base)) ? target : null;
}

function mime(filePath: string): string {
  if (filePath.endsWith('.html')) return 'text/html; charset=utf-8';
  if (filePath.endsWith('.js')) return 'text/javascript; charset=utf-8';
  if (filePath.endsWith('.css')) return 'text/css; charset=utf-8';
  if (filePath.endsWith('.png')) return 'image/png';
  if (filePath.endsWith('.ogg')) return 'audio/ogg';
  if (filePath.endsWith('.wav')) return 'audio/wav';
  if (filePath.endsWith('.svg')) return 'image/svg+xml';
  return 'application/octet-stream';
}
