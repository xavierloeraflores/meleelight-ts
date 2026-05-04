import type { CharacterId } from '@/types/domain';

export type CharacterDefinition = {
  id: CharacterId;
  key: string;
  name: string;
  color: string;
  accent: string;
  mass: number;
  gravity: number;
  jumpVelocity: number;
  runSpeed: number;
  fallSpeed: number;
};

export const CHARACTERS: CharacterDefinition[] = [
  {
    id: 0,
    key: 'marth',
    name: 'Marth',
    color: '#5f8ee9',
    accent: '#dce8ff',
    mass: 87,
    gravity: 0.085,
    jumpVelocity: 3.7,
    runSpeed: 1.45,
    fallSpeed: 2.2,
  },
  {
    id: 1,
    key: 'puff',
    name: 'Jigglypuff',
    color: '#f3a9d5',
    accent: '#fff2fb',
    mass: 60,
    gravity: 0.064,
    jumpVelocity: 2.8,
    runSpeed: 1.1,
    fallSpeed: 1.6,
  },
  {
    id: 2,
    key: 'fox',
    name: 'Fox',
    color: '#f09041',
    accent: '#ffe2c1',
    mass: 75,
    gravity: 0.12,
    jumpVelocity: 3.9,
    runSpeed: 1.9,
    fallSpeed: 2.8,
  },
  {
    id: 3,
    key: 'falco',
    name: 'Falco',
    color: '#45a6f5',
    accent: '#ddf3ff',
    mass: 80,
    gravity: 0.11,
    jumpVelocity: 4.1,
    runSpeed: 1.45,
    fallSpeed: 3,
  },
  {
    id: 4,
    key: 'falcon',
    name: 'Captain Falcon',
    color: '#8b63d9',
    accent: '#efe6ff',
    mass: 104,
    gravity: 0.11,
    jumpVelocity: 3.6,
    runSpeed: 2.1,
    fallSpeed: 2.9,
  },
];

export function getCharacter(id: CharacterId): CharacterDefinition {
  return CHARACTERS[id] ?? CHARACTERS[0];
}

export function nextCharacter(id: CharacterId, direction: 1 | -1): CharacterId {
  const next = (id + direction + CHARACTERS.length) % CHARACTERS.length;
  return next as CharacterId;
}
