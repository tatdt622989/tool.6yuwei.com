// The air in the chamber and what it does to each thing. Pure numbers: nothing here touches the DOM or WebGL, so it is
// all testable. Pressures are in kPa, temperatures in °C, times in seconds of a run at normal speed.

import type { LocaleTable } from '../../i18n/locales';

/** Things that go in the chamber, in button order. */
export const CHAMBER_ITEMS = [
  'marshmallow',
  'water',
  'glove',
  'balloon',
  'egg',
  'coffee',
  'chips',
  'slime',
  'juice',
  'drone',
  'foam',
  'pie',
  'cola',
  'pillow',
  'feather',
  'candle',
  'wrap',
  'sucker',
  'clock',
  'diamond',
] as const;
export type ItemId = (typeof CHAMBER_ITEMS)[number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const smoothstep = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// ---------- The air ----------

/** Standard air pressure at sea level. */
export const P0 = 101.325;
/** As far as the pump gets. */
export const P_END = 0.05;
/** The pump has done its job below this. */
export const P_DONE = 0.1;
/** Each TAU seconds the pump takes out 63 % of the air that is left; faster near the end, where less happens. */
const TAU = 2;
const tau = (p: number) => TAU / (1 + 1.6 * smoothstep(12, 2, p));
const VENT_TAU = 0.75;

/** Pressure after pumping for `dt`. Vapour coming off something wet (`vapour`) keeps the pressure from falling further. */
export function pump(p: number, dt: number, vapour = 0): number {
  const floor = Math.max(P_END, vapour);
  return p <= floor ? Math.min(p + (floor - p) * (1 - Math.exp(-dt / 0.3)), floor) : floor + (p - floor) * Math.exp(-dt / tau(p));
}

/** Pressure after letting air back in for `dt`. */
export function vent(p: number, dt: number): number {
  const next = P0 + (p - P0) * Math.exp(-dt / VENT_TAU);
  return next > P0 * 0.985 ? P0 : next;
}

/** US Standard Atmosphere 1976: base height (m), pressure there (kPa), temperature (K) and its change per metre. */
const LAYERS: [number, number, number, number][] = [
  [0, 101.325, 288.15, -0.0065],
  [11000, 22.63206, 216.65, 0],
  [20000, 5.474889, 216.65, 0.001],
  [32000, 0.8680187, 228.65, 0.0028],
  [47000, 0.1109063, 270.65, 0],
  [51000, 0.06693887, 270.65, -0.0028],
];
/** g·M/R of air, in K/m. */
const GMR = 0.0341632;

/** How high up the air is this thin, in metres. */
export function altitudeOf(kPa: number): number {
  const p = clamp(kPa, 0.01, P0);
  let i = LAYERS.length - 1;
  while (i > 0 && p > LAYERS[i][1]) i--;
  const [h, pb, t, l] = LAYERS[i];
  return l === 0 ? h - (Math.log(p / pb) * t) / GMR : h + (t / l) * ((p / pb) ** (-l / GMR) - 1);
}

/** Air pressure at a height in metres. */
export function pressureAt(m: number): number {
  let i = LAYERS.length - 1;
  while (i > 0 && m < LAYERS[i][0]) i--;
  const [h, pb, t, l] = LAYERS[i];
  return l === 0 ? pb * Math.exp((-GMR * (m - h)) / t) : pb * (1 + (l * (m - h)) / t) ** (-GMR / l);
}

/** The highest mountain at home, by language: 玉山, Denali, 富士山. */
export const PEAKS: LocaleTable<number> = { 'zh-TW': 3952, en: 6190, ja: 3776 };

/** Places on the way up, for the readout: the last one passed names the height. */
export type Landmark = 'ground' | 'peak' | 'everest' | 'plane' | 'armstrong' | 'mars' | 'jump' | 'space';
export const LANDMARKS: [Landmark, number][] = [
  ['ground', 0],
  // The highest mountain at home: see PEAKS.
  ['peak', 3952],
  ['everest', 8849],
  ['plane', 10600],
  // Where water boils at body temperature (6.3 kPa).
  ['armstrong', 19000],
  // About the air pressure on the ground on Mars (0.6 kPa).
  ['mars', 34500],
  // Highest parachute jump: Alan Eustace, 41,419 m, 2014.
  ['jump', 41419],
  ['space', 50000],
];

export function landmarkAt(m: number, peak = LANDMARKS[1][1]): Landmark {
  let name: Landmark = 'ground';
  for (const [id, h] of LANDMARKS) if (m >= (id === 'peak' ? peak : h) - 1) name = id;
  return name;
}

/** Heights the pump can be told to stop at (m) besides the local peak; 0 = all the way down. */
export const STOPS = [8849, 10600, 19000];

/** How much of the way down the pump is, 0–1, on a log scale so every step of the way shows. */
export const pumpProgress = (kPa: number) => clamp(Math.log(P0 / Math.max(kPa, 1e-6)) / Math.log(P0 / P_DONE));

/** "101 kPa", "8.4 kPa", "0.62 kPa". */
export function formatPressure(kPa: number): string {
  return `${kPa >= 99.95 ? Math.round(kPa) : kPa >= 10 ? kPa.toFixed(1) : kPa.toFixed(2)} kPa`;
}

/** Height rounded the way people say it: to 10 m, then to 100 m. */
export const roundAltitude = (m: number) => (m < 1000 ? Math.round(m / 10) * 10 : Math.round(m / 100) * 100);

// ---------- Water ----------

/** Pressure at which water of this temperature boils (Buck equation), in kPa. */
export const boilingPressure = (c: number) => 0.61121 * Math.exp((18.678 - c / 234.5) * (c / (257.14 + c)));

export const ROOM_C = 22;

export interface WaterState {
  /** Temperature of the water. */
  c: number;
  /** Share that has frozen. */
  ice: number;
  /** How hard it boils now, 0–1. */
  boil: number;
}

/** How fast a drink cools while it boils (°C a second) and then freezes (share a second). */
export interface Chill {
  cool: number;
  freeze: number;
}
export const WATER: Chill = { cool: 4.6, freeze: 0.26 };
/** Hot coffee has much further to fall, so its clock runs faster. */
export const COFFEE: Chill = { cool: 17, freeze: 0.5 };
/** A freshly poured cup. It boils at about 47 kPa, the air at the top of Denali. */
export const COFFEE_C = 80;

/**
 * Boiling takes heat out of the water, so it gets colder while it boils, and freezes once it is down to 0 °C. A real
 * glass takes minutes; here it is sped up to seconds.
 */
export function stepWater(w: WaterState, kPa: number, dt: number, k = WATER): WaterState {
  const boil = w.ice >= 1 ? 0 : clamp((boilingPressure(w.c) / kPa - 1) / 0.15);
  const c = Math.max(0, w.c - boil * k.cool * dt);
  const ice = c <= 0 ? clamp(w.ice + boil * k.freeze * dt) : w.ice;
  return { c, ice, boil: boil * (1 - ice) };
}

/** Vapour it gives off, which holds the pressure up: about half its boiling pressure (a strong pump) until it is solid ice. */
export const waterVapour = (w: WaterState) => (w.ice >= 1 ? 0 : boilingPressure(w.c) * 0.5);

// ---------- Trapped gas ----------

/** Rubber pulls in with about this much extra pressure, so a balloon grows a little less than free air would. */
const RUBBER = 3;
/** A small balloon bursts at this many times its size. */
export const BALLOON_BURST = 14;
export const balloonSize = (kPa: number) => (P0 + RUBBER) / (kPa + RUBBER);

/** A chip bag is slack at first and cannot stretch, so once it is full its air pushes on the seams. */
export const BAG_FULL = 1.6;
/** The seams give way at this difference between inside and outside (kPa). An estimate: it depends on the bag. */
export const BAG_SEAM = 35;
export const bagSize = (kPa: number) => Math.min(BAG_FULL, P0 / kPa);
export const bagStrain = (kPa: number) => (P0 / bagSize(kPa) - kPa) / BAG_SEAM;

export interface SpongeState {
  size: number;
  /** Gas still in its bubbles, as a share of what it started with. */
  gas: number;
}

/** How something full of tiny bubbles behaves: how far it swells, when bubbles start to tear, and what is left after. */
export interface Sponge {
  /** Most it swells to. */
  max: number;
  /** Bubbles tear above this size, losing `leak` of their gas a second. */
  tear: number;
  leak: number;
  /** Least gas that stays in. */
  keep: number;
  /** Share of its volume that is not gas. */
  solid: number;
}

/** Marshmallow: swells to about three times its volume, then ends up about half as big as it started. */
export const MARSHMALLOW: Sponge = { max: 3.1, tear: 2.1, leak: 0.24, keep: 0.28, solid: 0.3 };
/** Shaving foam: thin bubble walls, so it swells far more and collapses to very little. */
export const FOAM: Sponge = { max: 9, tear: 5, leak: 0.2, keep: 0.16, solid: 0.08 };
/** Slime: about a fifth of it is air kneaded in, which works its way out and leaves it smaller and clear. */
export const SLIME: Sponge = { max: 5.5, tear: 2.4, leak: 0.17, keep: 0.08, solid: 0.8 };
/** The marshmallow layer of a choco pie, pressed between two biscuits. */
export const FILLING: Sponge = { max: 4.6, tear: 2.8, leak: 0.22, keep: 0.24, solid: 0.3 };
/** Share of the whole pie that layer is. */
export const FILLING_SHARE = 0.4;

/** The bubbles swell towards the size their gas wants at this pressure, held back by what surrounds them. */
export function stepSponge(s: SpongeState, kPa: number, dt: number, k: Sponge): SpongeState {
  const gas = s.size > k.tear ? Math.max(k.keep, s.gas - k.leak * dt * (kPa < P0 / k.tear ? 1 : 0)) : s.gas;
  const free = k.solid + ((1 - k.solid) * gas * P0) / kPa;
  // Stretched walls hold it back more and more: it closes in on `max`, less what the lost gas no longer fills.
  const top = k.max * (0.55 + 0.45 * gas);
  const want = free <= 1 ? free : 1 + (top - 1) * (1 - Math.exp(-(free - 1) / (top - 1)));
  return { gas, size: s.size + (want - s.size) * (1 - Math.exp(-dt / 0.18)) };
}

/** Cola: how much foam its gas makes, 0–1, as the pressure drops. */
export const colaFoam = (kPa: number) => smoothstep(85, 12, kPa);

/** Pressure at which bubble `i` of the wrap bursts; about a third never do. `r` is its own random number, 0–1. */
export const wrapBurst = (r: number) => (r > 0.66 ? 0 : lerp(0.6, 26, (r / 0.66) ** 1.6));

/** A suction cup (40 mm, 1 kg on it) is held up by outside air alone; it lets go when that gets too thin. */
export const SUCKER_DROP = 20;
/** Grip left, 0–1. */
export const suckerGrip = (kPa: number) => clamp((kPa - SUCKER_DROP) / (P0 - SUCKER_DROP));

/** How loud a bell in the chamber still is, 0–1: thinner air carries less sound. */
export const loudness = (kPa: number) => (kPa <= 0.5 ? 0 : clamp(kPa / P0));

/** A rubber glove pulled over a jar: the jar's air moves into it, and the rubber holds it back more and more. */
export const gloveSize = (kPa: number) => 1 + 8 * (1 - Math.exp(-(P0 / kPa - 1) / 6));

/** A pillow in a vacuum storage bag is held flat by the air outside. Its stuffing pushes back like a spring. */
export const PILLOW_FULL = 5;
export function pillowSize(kPa: number): number {
  const free = (p: number) => 1 / (1 + p / 14);
  return lerp(1, PILLOW_FULL, (free(kPa) - free(P0)) / (1 - free(P0)));
}

/** A carton of juice with a straw in it: the bit of air at the top swells and pushes the juice out. Share left, 0–1. */
export const JUICE_AIR = 0.1;
export const juiceLeft = (kPa: number) => clamp(1 - JUICE_AIR * (P0 / kPa - 1), 0.04, 1);

/** An egg in the mouth of a bottle slips in once the air outside pushes this much harder than the air inside (kPa). */
export const EGG_SLIP = 14;

/**
 * A small drone falls below this pressure, its motors already flat out: about 6,500 m. In a test a small drone lost all
 * its lift at 16.5 inHg of vacuum, which leaves 45 kPa.
 */
export const DRONE_MIN = 45;
/** How hard the motors have to work to hover, 0–1. */
export const dronePower = (kPa: number) => clamp(Math.sqrt(DRONE_MIN / kPa));

/** A candle goes out below this. An estimate: flames die somewhere around a quarter to a third of normal pressure. */
export const CANDLE_OUT = 27;

/** Share of the air that is left, 0–1. */
export const airLeft = (kPa: number) => clamp(kPa / P0);

// ---------- Duel ----------

/** The one that swelled more wins; within 3 % is a tie. */
export function duelWinner(a: number, b: number): 0 | 1 | null {
  if (Math.abs(a - b) <= Math.max(a, b) * 0.03) return null;
  return a > b ? 0 : 1;
}

/** The other side's default when a duel starts. */
export function duelRival(id: ItemId): ItemId {
  return id === 'foam' ? 'marshmallow' : 'foam';
}

// ---------- Links that open the page with something in the chamber ----------

export type Mode = 'single' | 'duel';

/** "?single=water", "?duel=foam-balloon", with "&stop=8849" when the pump is set to stop at a height. */
export const lineupQuery = (mode: Mode, ids: ItemId[], stop = 0) => `?${mode}=${ids.join('-')}${stop > 0 ? `&stop=${stop}` : ''}`;

export function parseLineup(search: string): { mode: Mode; ids: ItemId[]; stop: number } | null {
  const q = new URLSearchParams(search);
  const stop = Number(q.get('stop'));
  for (const mode of ['duel', 'single'] as const) {
    const ids = (q.get(mode) ?? '').split('-') as ItemId[];
    if (ids.length !== (mode === 'duel' ? 2 : 1) || !ids.every((id) => CHAMBER_ITEMS.includes(id))) continue;
    return { mode, ids, stop: [...Object.values(PEAKS), ...STOPS].includes(stop) ? stop : 0 };
  }
  return null;
}
