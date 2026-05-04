import type { StageDefinition, Vec2 } from '@/types/domain';

const v = (x: number, y: number): Vec2 => ({ x, y });

const common = {
  scale: 4.5,
  offset: v(600, 480),
  startingPoints: [v(-50, 50), v(50, 50), v(-25, 5), v(25, 5)],
  startingFace: [1, -1, 1, -1] as Array<1 | -1>,
  respawnPoints: [v(-50, 50), v(50, 50), v(-25, 35), v(25, 35)],
  blastzone: {
    min: v(-224, -108.8),
    max: v(224, 200),
  },
};

export const STAGES: StageDefinition[] = [
  {
    id: 'battlefield',
    name: 'Battlefield',
    icon: '/assets/stage-icons/bf.png',
    music: 'battlefield',
    ...common,
    ground: [[v(-68.4, 0), v(68.4, 0)]],
    platforms: [[v(-57.6, 27.2), v(-20, 27.2)], [v(20, 27.2), v(57.6, 27.2)], [v(-18.8, 54.4), v(18.8, 54.4)]],
  },
  {
    id: 'ystory',
    name: "Yoshi's Story",
    icon: '/assets/stage-icons/ys.png',
    music: 'yStory',
    ...common,
    ground: [[v(-56, 0), v(56, 0)]],
    platforms: [[v(-59, 23), v(-28, 23)], [v(28, 23), v(59, 23)], [v(-15, 42), v(15, 42)]],
  },
  {
    id: 'pstadium',
    name: 'Pokemon Stadium',
    icon: '/assets/stage-icons/ps.png',
    music: 'pStadium',
    ...common,
    ground: [[v(-87, 0), v(87, 0)]],
    platforms: [[v(-55, 27), v(-25, 27)], [v(25, 27), v(55, 27)]],
  },
  {
    id: 'dreamland',
    name: 'Dream Land',
    icon: '/assets/stage-icons/dl.png',
    music: 'dreamland',
    ...common,
    ground: [[v(-77, 0), v(77, 0)]],
    platforms: [[v(-61, 31), v(-31, 31)], [v(31, 31), v(61, 31)], [v(-19, 51), v(19, 51)]],
  },
  {
    id: 'fdest',
    name: 'Final Destination',
    icon: '/assets/stage-icons/fd.png',
    music: 'finald',
    ...common,
    ground: [[v(-89, 0), v(89, 0)]],
    platforms: [],
  },
  {
    id: 'fountain',
    name: 'Fountain of Dreams',
    icon: '/assets/stage-icons/fod.png',
    music: 'fod',
    ...common,
    ground: [[v(-63, 0), v(63, 0)]],
    platforms: [[v(-49, 24), v(-21, 24)], [v(21, 24), v(49, 24)], [v(-14, 43), v(14, 43)]],
  },
];

export function getStage(index: number): StageDefinition {
  return STAGES[((index % STAGES.length) + STAGES.length) % STAGES.length];
}

export function toScreen(stage: StageDefinition, point: Vec2): Vec2 {
  return {
    x: stage.offset.x + point.x * stage.scale,
    y: stage.offset.y - point.y * stage.scale,
  };
}
