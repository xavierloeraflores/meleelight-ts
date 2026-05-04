import { describe, expect, it } from 'vitest';
import { decodeReplay, encodeReplay } from '@/replay';
import type { ReplayFileV1 } from '@/types/domain';

describe('replay encoding', () => {
  it('round-trips a v1 replay payload', () => {
    const replay: ReplayFileV1 = {
      version: 1,
      createdAt: '2026-04-25T00:00:00.000Z',
      stageId: 'battlefield',
      selectedStage: 0,
      characterSelections: [0, 1, 2, 3],
      playerKinds: ['human', 'cpu', 'empty', 'empty'],
      frames: [],
    };
    expect(decodeReplay(encodeReplay(replay))).toEqual(replay);
  });
});
