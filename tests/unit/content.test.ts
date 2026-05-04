import { describe, expect, it } from 'vitest';
import { contentInventory } from '@/data/contentInventory';

describe('content inventory', () => {
  it('tracks the committed character, animation, move, and stage content', () => {
    expect(contentInventory.characters).toEqual(['falco', 'falcon', 'fox', 'marth', 'puff']);
    expect(contentInventory.sharedCharacterContent).toBe(true);
    expect(contentInventory.animationFiles).toBe(754);
    expect(contentInventory.moveFiles).toBe(428);
    expect(contentInventory.stageFiles).toBe(25);
  });
});
