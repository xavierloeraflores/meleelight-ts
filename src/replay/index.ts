import localforage from 'localforage';
import { deflate, inflate } from 'pako';
import type { ReplayFileV1 } from '@/types/domain';

const REPLAY_STORE = 'meleelight-replays';

localforage.config({
  name: 'MeleeLight',
  storeName: REPLAY_STORE,
  description: 'Melee Light replay storage',
});

export function encodeReplay(replay: ReplayFileV1): Uint8Array {
  return deflate(JSON.stringify(replay));
}

export function decodeReplay(data: Uint8Array | ArrayBuffer | string): ReplayFileV1 {
  const payload =
    typeof data === 'string'
      ? data
      : inflate(data instanceof ArrayBuffer ? new Uint8Array(data) : data, { to: 'string' });
  const replay = JSON.parse(payload) as ReplayFileV1;
  if (replay.version !== 1) {
    throw new Error(`Unsupported replay version: ${String((replay as { version?: unknown }).version)}`);
  }
  return replay;
}

export async function saveReplay(replay: ReplayFileV1): Promise<string> {
  const key = `replay-${replay.createdAt}.json`;
  await localforage.setItem(key, encodeReplay(replay));
  return key;
}

export async function loadReplayFromFile(file: File): Promise<ReplayFileV1> {
  const buffer = await file.arrayBuffer();
  return decodeReplay(buffer);
}

export function downloadReplay(replay: ReplayFileV1): void {
  const encoded = encodeReplay(replay);
  const arrayBuffer = new ArrayBuffer(encoded.byteLength);
  new Uint8Array(arrayBuffer).set(encoded);
  const blob = new Blob([arrayBuffer], {
    type: 'application/octet-stream',
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `replay-${replay.createdAt}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}
