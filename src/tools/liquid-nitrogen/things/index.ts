import type { ThingId } from '../logic';
import { make as ball } from './ball';
import { make as balloon } from './balloon';
import { make as banana } from './banana';
import { make as egg } from './egg';
import { make as grapes } from './grapes';
import { make as hose } from './hose';
import { make as lettuce } from './lettuce';
import { make as magnet } from './magnet';
import { make as rose } from './rose';
import { make as slime } from './slime';
import { make as spoon } from './spoon';
import { make as strawberry } from './strawberry';
import { make as tennis } from './tennis';
import type { Make } from './thing';
import { make as tomato } from './tomato';

export const MAKERS: Record<ThingId, Make> = { rose, banana, balloon, ball, tomato, egg, grapes, strawberry, lettuce, tennis, hose, slime, magnet, spoon };
