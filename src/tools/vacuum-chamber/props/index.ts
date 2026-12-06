import type { ItemId } from '../logic';
import { make as balloon } from './balloon';
import { make as chips } from './chips';
import { make as clock } from './clock';
import { make as cola } from './cola';
import { make as diamond } from './diamond';
import { make as foam } from './foam';
import { make as marshmallow } from './marshmallow';
import type { Make } from './parts';
import { make as sucker } from './sucker';
import { make as water } from './water';
import { make as wrap } from './wrap';

export const MAKERS: Record<ItemId, Make> = { marshmallow, water, balloon, chips, foam, cola, wrap, sucker, clock, diamond };
