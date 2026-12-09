// Every thing's model, by id.
import type { ItemId } from '../logic';
import { coconut, watermelon } from './food';
import { bowling, drive, ice, plank, steel, toycar, tyre } from './hard';
import { bottle, cans, cds, glass, keyboard, pencils } from './household';
import type { Make } from './look';
import { basketball, box, foam, paper, teddy } from './soft';

export const MAKERS: Record<ItemId, Make> = {
  watermelon,
  coconut,
  basketball,
  teddy,
  foam,
  box,
  bottle,
  cans,
  glass,
  cds,
  pencils,
  keyboard,
  paper,
  ice,
  plank,
  drive,
  toycar,
  tyre,
  bowling,
  steel,
};
