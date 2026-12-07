// Where each thing's 3D model lives. Every model is its own small file, downloaded the first time someone picks it, and
// so are its sounds.
import type { ItemId } from '../logic';
import type { Clip } from '../sfx';
import type { Make } from './parts';

export const LOADERS: Record<ItemId, () => Promise<{ make: Make }>> = {
  can: () => import('./can'),
  bottle: () => import('./bottle'),
  glass: () => import('./glass'),
  mug: () => import('./mug'),
  ice: () => import('./ice'),
  diamond: () => import('./diamond'),
  ball: () => import('./ball'),
  pudding: () => import('./pudding'),
  tomato: () => import('./tomato'),
  melon: () => import('./melon'),
  egg: () => import('./egg'),
  burger: () => import('./burger'),
  bulb: () => import('./bulb'),
  phone: () => import('./phone'),
  soda: () => import('./soda'),
  cube: () => import('./cube'),
  candy: () => import('./candy'),
  pig: () => import('./pig'),
  paper: () => import('./paper'),
  spring: () => import('./spring'),
  brick: () => import('./brick'),
  coconut: () => import('./coconut'),
  onion: () => import('./onion'),
  choco: () => import('./choco'),
};

/** The sound clips each thing uses, besides the motor and the crack ticks. */
export const SOUNDS: Record<ItemId, Clip[]> = {
  can: ['crush'],
  bottle: ['bottle'],
  glass: ['shatter'],
  mug: ['mug'],
  ice: ['ice'],
  diamond: ['gem'],
  ball: ['ball'],
  pudding: ['squish'],
  tomato: ['tomato'],
  melon: ['melon'],
  egg: ['egg'],
  burger: ['squish', 'tomato'],
  bulb: ['bulb', 'zap'],
  phone: ['phone', 'zap'],
  soda: ['crush', 'fizz'],
  cube: ['cube'],
  candy: ['shatter'],
  pig: ['pig'],
  paper: ['paper'],
  spring: ['spring'],
  brick: ['cube', 'zap'],
  coconut: ['coconut'],
  onion: ['onion'],
  choco: ['choco'],
};
