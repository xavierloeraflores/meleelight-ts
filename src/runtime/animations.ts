import type { CharacterAnimationSets } from '@/types/runtimeContent';
import marth from './animations/marth';
import puff from './animations/puff';
import fox from './animations/fox';
import falco from './animations/falco';
import falcon from './animations/falcon';

const animations: CharacterAnimationSets = [marth, puff, fox, falco, falcon];

window.animations = animations;

export default animations;
