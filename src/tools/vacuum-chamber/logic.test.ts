import { describe, expect, it } from 'vitest';
import {
  BAG_FULL,
  BALLOON_BURST,
  CANDLE_OUT,
  CHAMBER_ITEMS,
  COFFEE,
  COFFEE_C,
  DRONE_MIN,
  FILLING,
  FOAM,
  MARSHMALLOW,
  P0,
  P_DONE,
  P_END,
  PILLOW_FULL,
  ROOM_C,
  SLIME,
  altitudeOf,
  bagSize,
  bagStrain,
  balloonSize,
  boilingPressure,
  dronePower,
  duelRival,
  duelWinner,
  formatPressure,
  gloveSize,
  juiceLeft,
  landmarkAt,
  lineupQuery,
  loudness,
  parseLineup,
  pillowSize,
  pressureAt,
  pump,
  pumpProgress,
  stepSponge,
  stepWater,
  suckerGrip,
  vent,
  waterVapour,
  wrapBurst,
  type Sponge,
} from './logic';

const DT = 1 / 60;

describe('the air', () => {
  it('matches the standard atmosphere', () => {
    expect(pressureAt(0)).toBeCloseTo(101.325, 3);
    expect(pressureAt(8849)).toBeCloseTo(31.4, 0);
    expect(pressureAt(11000)).toBeCloseTo(22.632, 2);
    expect(pressureAt(20000)).toBeCloseTo(5.475, 2);
    expect(pressureAt(47000)).toBeCloseTo(0.1109, 3);
  });

  it('turns a pressure back into its height', () => {
    for (const m of [0, 500, 3952, 8849, 10600, 19000, 25000, 41419, 49000, 53000]) expect(altitudeOf(pressureAt(m))).toBeCloseTo(m, 0);
  });

  it('names the last landmark passed, with the local peak', () => {
    expect(landmarkAt(0)).toBe('ground');
    expect(landmarkAt(3800)).toBe('ground');
    expect(landmarkAt(3800, 3776)).toBe('peak');
    expect(landmarkAt(8849)).toBe('everest');
    expect(landmarkAt(60000)).toBe('space');
  });

  it('pumps down in about 9 s and fills again in a few', () => {
    let p = P0;
    let t = 0;
    while (p > P_DONE && t < 60) {
      p = pump(p, DT);
      t += DT;
    }
    expect(t).toBeGreaterThan(7);
    expect(t).toBeLessThan(11);
    expect(p).toBeGreaterThan(P_END);
    expect(pumpProgress(p)).toBeCloseTo(1, 2);
    t = 0;
    while (p < P0 && t < 60) {
      p = vent(p, DT);
      t += DT;
    }
    expect(t).toBeLessThan(6);
  });

  it('does not change with the frame rate', () => {
    let a = P0;
    let b = P0;
    for (let i = 0; i < 240; i++) a = pump(a, 1 / 120);
    for (let i = 0; i < 60; i++) b = pump(b, 1 / 30);
    expect(a).toBeCloseTo(b, 6);
  });

  it('writes pressures short', () => {
    expect([P0, 33.71, 2.645, 0.0999].map(formatPressure)).toEqual(['101 kPa', '33.7 kPa', '2.65 kPa', '0.10 kPa']);
  });
});

describe('water', () => {
  it('knows when water boils', () => {
    expect(boilingPressure(100)).toBeCloseTo(101.3, 0);
    expect(boilingPressure(37)).toBeCloseTo(6.28, 1);
    expect(boilingPressure(20)).toBeCloseTo(2.34, 1);
    expect(boilingPressure(0)).toBeCloseTo(0.611, 3);
  });

  it('stays still on Everest, then boils, cools and freezes', () => {
    let w = { c: ROOM_C, ice: 0, boil: 0 };
    for (let i = 0; i < 600; i++) w = stepWater(w, pressureAt(8849), DT);
    expect(w).toEqual({ c: ROOM_C, ice: 0, boil: 0 });
    let p = P0;
    let t = 0;
    let boiledAt = 0;
    while (p > P_DONE && t < 60) {
      p = pump(p, DT, waterVapour(w));
      w = stepWater(w, p, DT);
      if (w.boil > 0 && !boiledAt) {
        boiledAt = p;
        expect(w.c).toBeGreaterThan(21);
      }
      t += DT;
    }
    expect(boiledAt).toBeCloseTo(2.6, 0);
    expect(w.c).toBe(0);
    expect(w.ice).toBe(1);
    expect(t).toBeLessThan(26);
  });
});

/** Pumps all the way down, waits, lets the air back in, and says how big it got and ended. */
function run(k: Sponge) {
  let s = { size: 1, gas: 1 };
  let p = P0;
  let top = 1;
  for (let t = 0; t < 16; t += DT) {
    p = pump(p, DT);
    s = stepSponge(s, p, DT, k);
    top = Math.max(top, s.size);
  }
  const inVacuum = s.size;
  for (let t = 0; t < 6; t += DT) {
    p = vent(p, DT);
    s = stepSponge(s, p, DT, k);
  }
  return { top, inVacuum, end: s.size };
}

describe('things with gas in them', () => {
  it('marshmallow swells, sags in the vacuum, and ends about half its size', () => {
    const r = run(MARSHMALLOW);
    expect(r.top).toBeGreaterThan(2.3);
    expect(r.top).toBeLessThan(3.1);
    expect(r.inVacuum).toBeLessThan(r.top - 0.2);
    expect(r.end).toBeGreaterThan(0.4);
    expect(r.end).toBeLessThan(0.6);
  });

  it('shaving foam swells far more and collapses', () => {
    const r = run(FOAM);
    expect(r.top).toBeGreaterThan(6);
    expect(r.end).toBeLessThan(0.35);
  });

  it('nothing happens to a sponge in ordinary air', () => {
    let s = { size: 1, gas: 1 };
    for (let i = 0; i < 600; i++) s = stepSponge(s, P0, DT, MARSHMALLOW);
    expect(s.size).toBeCloseTo(1, 6);
    expect(s.gas).toBe(1);
  });

  it('balloon bursts above the airliners and below 30 km', () => {
    expect(balloonSize(P0)).toBe(1);
    expect(balloonSize(pressureAt(10600))).toBeLessThan(BALLOON_BURST);
    expect(balloonSize(pressureAt(30000))).toBeGreaterThan(BALLOON_BURST);
  });

  it('chip bag holds on Everest and bursts at an airliner’s height', () => {
    expect(bagStrain(P0)).toBe(0);
    expect(bagSize(pressureAt(8849))).toBe(BAG_FULL);
    expect(bagStrain(pressureAt(8849))).toBeLessThan(1);
    expect(bagStrain(pressureAt(10600))).toBeGreaterThan(1);
  });

  it('some bubbles of the wrap survive', () => {
    expect(wrapBurst(0.9)).toBe(0);
    expect(wrapBurst(0)).toBeGreaterThan(0);
    expect(wrapBurst(0.6)).toBeLessThan(27);
  });

  it('the suction cup holds on Everest and lets go higher up; the bell falls silent', () => {
    expect(suckerGrip(pressureAt(8849))).toBeGreaterThan(0);
    expect(suckerGrip(pressureAt(19000))).toBe(0);
    expect(loudness(P0)).toBe(1);
    expect(loudness(P_DONE)).toBe(0);
  });
});

describe('the second ten', () => {
  it('hot coffee boils on Denali, not on Mount Fuji, and is ice before the run gets long', () => {
    const start = { c: COFFEE_C, ice: 0, boil: 0 };
    expect(stepWater(start, pressureAt(3776), DT, COFFEE).boil).toBe(0);
    expect(stepWater(start, pressureAt(6190), DT, COFFEE).boil).toBeGreaterThan(0);
    let [w, p, t] = [start, P0, 0];
    for (; t < 30 && w.ice < 1; t += DT) {
      p = pump(p, DT, 0.4 * waterVapour(w));
      w = stepWater(w, p, DT, COFFEE);
    }
    expect(w).toMatchObject({ c: 0, ice: 1 });
    expect(t).toBeLessThan(14);
  });

  it('everything starts at its own size and only grows as the air goes', () => {
    for (const size of [gloveSize, pillowSize]) {
      expect(size(P0)).toBeCloseTo(1, 5);
      let was = 1;
      for (let p = P0 - 1; p > P_END; p -= 1) {
        expect(size(p)).toBeGreaterThan(was);
        was = size(p);
      }
    }
    expect(gloveSize(P_END)).toBeLessThanOrEqual(9);
    expect(pillowSize(P_END)).toBeLessThanOrEqual(PILLOW_FULL);
  });

  it('the juice comes out little by little, and a last sip stays', () => {
    expect(juiceLeft(P0)).toBe(1);
    expect(juiceLeft(P0 / 2)).toBeCloseTo(0.9, 5);
    expect(juiceLeft(P_END)).toBe(0.04);
  });

  it('the drone still flies on Denali but not on Everest, with the motors flat out when it drops', () => {
    expect(pressureAt(6190)).toBeGreaterThan(DRONE_MIN);
    expect(pressureAt(8849)).toBeLessThan(DRONE_MIN);
    expect(dronePower(P0)).toBeCloseTo(0.67, 2);
    expect(dronePower(DRONE_MIN)).toBe(1);
  });

  it('the candle still burns on Everest and is out at an airliner’s height', () => {
    expect(pressureAt(8849)).toBeGreaterThan(CANDLE_OUT);
    expect(pressureAt(10600)).toBeLessThan(CANDLE_OUT);
  });

  it('slime and pie filling swell, then end smaller than they began', () => {
    for (const k of [SLIME, FILLING]) {
      const r = run(k);
      expect(r.top).toBeGreaterThan(2);
      expect(r.end).toBeLessThan(0.95);
    }
  });
});

describe('duel and links', () => {
  it('picks the one that swelled more', () => {
    expect(duelWinner(3, 8)).toBe(1);
    expect(duelWinner(8, 3)).toBe(0);
    expect(duelWinner(1, 1)).toBe(null);
    for (const id of CHAMBER_ITEMS) expect(duelRival(id)).not.toBe(id);
  });

  it('round-trips a lineup', () => {
    expect(parseLineup(lineupQuery('duel', ['foam', 'balloon'], 8849))).toEqual({ mode: 'duel', ids: ['foam', 'balloon'], stop: 8849 });
    expect(parseLineup(lineupQuery('single', ['water']))).toEqual({ mode: 'single', ids: ['water'], stop: 0 });
  });

  it('ignores links that make no sense', () => {
    for (const q of ['', '?single=cat', '?duel=water', '?single=water-foam', '?duel=water-cat']) expect(parseLineup(q)).toBeNull();
    expect(parseLineup('?single=water&stop=77')?.stop).toBe(0);
  });
});
