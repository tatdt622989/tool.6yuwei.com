import { describe, expect, it } from 'vitest';
import i18n from './i18n';
import metaJa from './meta.ja';
import metaZh from './meta';
import {
  AGE_TABLE,
  FREE_DEFAULT_HZ,
  FREE_FADE_SEC,
  FREE_MAX_HZ,
  FREE_MIN_HZ,
  FREE_STEP_HZ,
  MAX_GAIN,
  MISS_LIMIT,
  PULSE,
  RAMP_SEC,
  REFERENCE_FADE_SEC,
  REFERENCE_GAIN,
  REFERENCE_HZ,
  STEPS_HZ,
  TEST_GAIN,
  answer,
  bandForHz,
  capGain,
  clampFreeHz,
  createTest,
  currentHz,
  highestHeard,
  khzText,
  maxPlayableHz,
  playableSteps,
  pulseSchedule,
  shareLine,
  summarize,
  toneGain,
  type BandId,
  type TestState,
} from './logic';

/** Answers the test from a list: true = heard. Stops when the test ends. */
function run(answers: boolean[], steps: readonly number[] = STEPS_HZ): TestState {
  return answers.reduce((state, heard) => answer(state, heard), createTest(steps));
}

describe('steps', () => {
  it('rise from about 8 kHz to 20 kHz', () => {
    expect(STEPS_HZ[0]).toBe(8000);
    expect(STEPS_HZ[STEPS_HZ.length - 1]).toBe(20000);
    for (let i = 1; i < STEPS_HZ.length; i++) expect(STEPS_HZ[i]).toBeGreaterThan(STEPS_HZ[i - 1]);
  });

  it('uses a 1 kHz reference tone, below every test tone', () => {
    expect(REFERENCE_HZ).toBe(1000);
    expect(REFERENCE_HZ).toBeLessThan(STEPS_HZ[0]);
  });
});

describe('levels', () => {
  it('never exceeds the hard cap', () => {
    expect(MAX_GAIN).toBeLessThanOrEqual(0.25);
    expect(capGain(1)).toBe(MAX_GAIN);
    expect(capGain(1000)).toBe(MAX_GAIN);
    expect(capGain(Number.POSITIVE_INFINITY)).toBe(0);
    expect(capGain(0.1)).toBe(0.1);
  });

  it('turns bad values into silence', () => {
    expect(capGain(Number.NaN)).toBe(0);
    expect(capGain(-0.5)).toBe(0);
    expect(capGain(0)).toBe(0);
  });

  it('keeps the reference tone quieter than the test tones', () => {
    expect(REFERENCE_GAIN).toBeLessThan(TEST_GAIN);
    expect(TEST_GAIN).toBeLessThanOrEqual(MAX_GAIN);
    // About 10 dB of headroom between the tone the volume is set on and the test tones.
    const db = 20 * Math.log10(TEST_GAIN / REFERENCE_GAIN);
    expect(db).toBeGreaterThan(6);
    expect(db).toBeLessThan(12);
  });

  it('gives low tones the reference level and high tones the test level', () => {
    expect(toneGain(1000)).toBe(REFERENCE_GAIN);
    expect(toneGain(4000)).toBe(REFERENCE_GAIN);
    expect(toneGain(8000)).toBe(TEST_GAIN);
    expect(toneGain(20000)).toBe(TEST_GAIN);
    for (const hz of STEPS_HZ) expect(toneGain(hz)).toBe(TEST_GAIN);
  });

  it('rises smoothly between 4 kHz and 8 kHz and stays under the cap everywhere', () => {
    let prev = toneGain(4000);
    for (let hz = 4100; hz <= 8000; hz += 100) {
      const g = toneGain(hz);
      expect(g).toBeGreaterThanOrEqual(prev);
      prev = g;
    }
    for (let hz = FREE_MIN_HZ; hz <= FREE_MAX_HZ; hz += FREE_STEP_HZ) expect(toneGain(hz)).toBeLessThanOrEqual(MAX_GAIN);
    // Halfway on a log scale is the geometric mean of the two levels.
    expect(toneGain(Math.sqrt(4000 * 8000))).toBeCloseTo(Math.sqrt(REFERENCE_GAIN * TEST_GAIN), 6);
  });

  it('is silent for a frequency that makes no sense', () => {
    expect(toneGain(0)).toBe(0);
    expect(toneGain(-100)).toBe(0);
    expect(toneGain(Number.NaN)).toBe(0);
  });
});

describe('output range', () => {
  it('allows 20 kHz at the usual sample rates', () => {
    expect(maxPlayableHz(44100)).toBeGreaterThanOrEqual(20000);
    expect(maxPlayableHz(48000)).toBeGreaterThanOrEqual(20000);
    expect(playableSteps(44100)).toEqual([...STEPS_HZ]);
    expect(playableSteps(48000)).toEqual([...STEPS_HZ]);
  });

  it('stays below half the sample rate', () => {
    for (const rate of [8000, 16000, 22050, 32000, 44100, 48000, 96000]) expect(maxPlayableHz(rate)).toBeLessThan(rate / 2);
  });

  it('drops the steps a low sample rate cannot play', () => {
    expect(playableSteps(32000)).toEqual([8000, 10000, 12000, 14000]);
    expect(playableSteps(22050)).toEqual([8000, 10000]);
    expect(playableSteps(16000)).toEqual([]);
  });

  it('handles a broken sample rate', () => {
    expect(maxPlayableHz(0)).toBe(0);
    expect(maxPlayableHz(Number.NaN)).toBe(0);
    expect(playableSteps(Number.NaN)).toEqual([]);
  });
});

describe('pulseSchedule', () => {
  it('lays out the beeps one after another with a fade at both ends', () => {
    const { pulses, total } = pulseSchedule();
    expect(pulses).toHaveLength(PULSE.count);
    pulses.forEach((p, i) => {
      expect(p.start).toBeCloseTo(i * (PULSE.onSec + PULSE.offSec), 9);
      expect(p.fullFrom - p.start).toBeCloseTo(RAMP_SEC, 9);
      expect(p.end - p.fullTo).toBeCloseTo(RAMP_SEC, 9);
      expect(p.end - p.start).toBeCloseTo(PULSE.onSec, 9);
      if (i > 0) expect(p.start).toBeGreaterThan(pulses[i - 1].end);
    });
    expect(total).toBeCloseTo(pulses[pulses.length - 1].end, 9);
  });

  it('fades for at least 20 ms, so switching the tone does not click', () => {
    expect(RAMP_SEC).toBeGreaterThanOrEqual(0.02);
  });

  it('brings the continuous tones in slowly, so a volume left too high is noticed in time', () => {
    expect(REFERENCE_FADE_SEC).toBeGreaterThanOrEqual(1);
    expect(FREE_FADE_SEC).toBeGreaterThanOrEqual(0.5);
  });

  it('never lets the fades overlap in a very short beep', () => {
    const { pulses } = pulseSchedule(1, 0.05, 0.1, 0.04);
    expect(pulses[0].fullFrom).toBeLessThanOrEqual(pulses[0].fullTo);
    expect(pulses[0].fullFrom).toBeCloseTo(0.025, 9);
  });

  it('is empty for zero beeps', () => {
    expect(pulseSchedule(0)).toEqual({ pulses: [], total: 0 });
  });
});

describe('clampFreeHz', () => {
  it('rounds to the step and keeps the value in range', () => {
    expect(clampFreeHz(8049)).toBe(8000);
    expect(clampFreeHz(8050)).toBe(8100);
    expect(clampFreeHz(10)).toBe(FREE_MIN_HZ);
    expect(clampFreeHz(99999)).toBe(FREE_MAX_HZ);
  });

  it('falls back to the default for a broken value', () => {
    expect(clampFreeHz(Number.NaN)).toBe(FREE_DEFAULT_HZ);
  });

  it('respects the highest frequency the output can play', () => {
    expect(clampFreeHz(18000, maxPlayableHz(32000))).toBe(14700);
    expect(clampFreeHz(Number.NaN, 5000)).toBe(5000);
    expect(clampFreeHz(3000, 500)).toBe(FREE_MIN_HZ);
  });
});

describe('test state machine', () => {
  it('asks the steps from low to high', () => {
    let state = createTest();
    expect(currentHz(state)).toBe(8000);
    state = answer(state, true);
    expect(currentHz(state)).toBe(10000);
    expect(state.done).toBe(false);
  });

  it('finishes after the last step when everything was heard', () => {
    const state = run(STEPS_HZ.map(() => true));
    expect(state.done).toBe(true);
    expect(currentHz(state)).toBeNull();
    expect(highestHeard(state)).toBe(20000);
  });

  it('stops after two misses in a row', () => {
    expect(MISS_LIMIT).toBe(2);
    const state = run([true, true, true, false, false, true, true]);
    expect(state.done).toBe(true);
    expect(state.answers).toEqual([true, true, true, false, false]);
    expect(highestHeard(state)).toBe(12000);
  });

  it('goes on after a single miss and counts a higher tone that was heard', () => {
    const state = run([true, true, false, true, true, false, false]);
    expect(state.done).toBe(true);
    expect(highestHeard(state)).toBe(15000);
  });

  it('ends without a result when nothing was heard', () => {
    const state = run([false, false]);
    expect(state.done).toBe(true);
    expect(highestHeard(state)).toBeNull();
  });

  it('ends on the last step even after a single miss', () => {
    const state = run([...STEPS_HZ.slice(0, -1).map(() => true), false]);
    expect(state.done).toBe(true);
    expect(highestHeard(state)).toBe(19000);
  });

  it('ignores answers after the end and does not change the old state', () => {
    const done = run([false, false]);
    expect(answer(done, true)).toBe(done);
    const start = createTest();
    answer(start, true);
    expect(start.answers).toEqual([]);
  });

  it('is done at once when there is nothing to play', () => {
    const state = createTest([]);
    expect(state.done).toBe(true);
    expect(currentHz(state)).toBeNull();
  });
});

describe('age bands', () => {
  it('maps the highest tone heard to a rough age band', () => {
    const expected: [number, BandId][] = [
      [8000, 'seventies'],
      [10000, 'sixties'],
      [12000, 'fifties'],
      [14000, 'forties'],
      [15000, 'forties'],
      [16000, 'thirties'],
      [17000, 'twenties'],
      [18000, 'twenties'],
      [19000, 'young'],
      [20000, 'young'],
    ];
    expect(expected.map(([hz]) => hz)).toEqual([...STEPS_HZ]);
    for (const [hz, band] of expected) expect(bandForHz(hz), `${hz} Hz`).toBe(band);
  });

  it('gives no band when nothing was heard', () => {
    expect(bandForHz(null)).toBe('none');
    expect(bandForHz(Number.NaN)).toBe('none');
    expect(bandForHz(500)).toBe('none');
  });

  it('lists the table from high to low without repeating a band', () => {
    for (let i = 1; i < AGE_TABLE.length; i++) expect(AGE_TABLE[i].minHz).toBeLessThan(AGE_TABLE[i - 1].minHz);
    expect(new Set(AGE_TABLE.map((row) => row.band)).size).toBe(AGE_TABLE.length);
    expect(AGE_TABLE[AGE_TABLE.length - 1].minHz).toBe(STEPS_HZ[0]);
  });
});

describe('summarize', () => {
  it('reports the highest tone, its band and every answer', () => {
    const result = summarize(run([true, true, true, true, false, false]));
    expect(result.topHz).toBe(14000);
    expect(result.band).toBe('forties');
    expect(result.deviceLimited).toBe(false);
    expect(result.steps).toEqual([
      { hz: 8000, heard: true },
      { hz: 10000, heard: true },
      { hz: 12000, heard: true },
      { hz: 14000, heard: true },
      { hz: 15000, heard: false },
      { hz: 16000, heard: false },
    ]);
  });

  it('has no band when no tone was heard', () => {
    const result = summarize(run([false, false]));
    expect(result.topHz).toBeNull();
    expect(result.band).toBe('none');
    expect(result.deviceLimited).toBe(false);
  });

  it('flags a result cut short by the device', () => {
    const steps = playableSteps(32000);
    const all = summarize(run(steps.map(() => true), steps));
    expect(all.topHz).toBe(14000);
    expect(all.deviceLimited).toBe(true);
    const some = summarize(run([true, true, false, false], steps));
    expect(some.deviceLimited).toBe(false);
  });

  it('is not device limited when the full test was heard', () => {
    expect(summarize(run(STEPS_HZ.map(() => true))).deviceLimited).toBe(false);
  });
});

describe('share line', () => {
  it('formats kHz without needless decimals', () => {
    expect(khzText(16000)).toBe('16');
    expect(khzText(12500)).toBe('12.5');
    expect(khzText(8000)).toBe('8');
  });

  it('fills the frequency, the band and the address', () => {
    const line = shareLine({ topHz: 16000 }, '30 代', 'https://example.com/ja/x/', '{band} / {khz} kHz {url}', 'none {url}');
    expect(line).toBe('30 代 / 16 kHz https://example.com/ja/x/');
  });

  it('uses the other line when nothing was heard', () => {
    expect(shareLine({ topHz: null }, '—', 'https://example.com/', '{band} {khz}', 'try it {url}')).toBe('try it https://example.com/');
  });
});

describe('i18n and meta', () => {
  const bandIds: BandId[] = ['none', ...AGE_TABLE.map((row) => row.band)];

  it.each(['zh-TW', 'ja'] as const)('%s has a label and a note for every band', (locale) => {
    const dict = i18n[locale]!;
    expect(Object.keys(dict.client.bands).sort()).toEqual([...bandIds].sort());
    for (const id of bandIds) {
      expect(dict.client.bands[id].label, id).not.toBe('');
      expect(dict.client.bands[id].note, id).not.toBe('');
    }
  });

  it.each(['zh-TW', 'ja'] as const)('%s share lines carry their placeholders', (locale) => {
    const { shareText, shareNone } = i18n[locale]!.client;
    for (const key of ['{khz}', '{band}', '{url}']) expect(shareText).toContain(key);
    expect(shareNone).toContain('{url}');
    expect(shareNone).not.toContain('{band}');
    const line = shareLine({ topHz: 17000 }, i18n[locale]!.client.bands.twenties.label, 'https://example.com/', shareText, shareNone);
    expect(line).not.toMatch(/\{\w+\}/);
    expect(line).toContain('17 kHz');
  });

  it.each(['zh-TW', 'ja'] as const)('%s says it is not a medical test and warns about the volume', (locale) => {
    const dict = i18n[locale]!;
    expect(dict.disclaimer).toMatch(locale === 'ja' ? /医療的な聴力検査ではありません/ : /不是醫療上的聽力檢查/);
    expect(dict.disclaimer).toContain(locale === 'ja' ? 'Bluetooth' : '藍牙');
    expect(dict.warn).toMatch(locale === 'ja' ? /音量を上げるのはやめてください/ : /不要為了聽到而把音量調大/);
    expect(dict.setupSteps).toHaveLength(3);
  });

  it('is not offered in English (no en strings yet)', () => {
    expect(i18n.en).toBeUndefined();
  });

  it('keeps the two metas in step', () => {
    expect(metaJa.slug).toBe('hearing-age-test');
    expect(metaZh.slug).toBe(metaJa.slug);
    expect(metaZh.category).toBe(metaJa.category);
    expect(metaZh.icon).toBe(metaJa.icon);
    for (const meta of [metaJa, metaZh]) {
      expect(meta.faq.length).toBeGreaterThanOrEqual(4);
      expect(meta.faq.length).toBeLessThanOrEqual(6);
      expect(meta.sections.length).toBeGreaterThanOrEqual(2);
      expect(meta.sections.length).toBeLessThanOrEqual(4);
    }
  });

  it('names every button the how-to steps mention', () => {
    const ja = i18n.ja!;
    const stepsJa = metaJa.howTo.join('');
    for (const label of [ja.client.refPlay, ja.begin, ja.heard, ja.missed, ja.replay, ja.copy, ja.freeTitle]) {
      expect(stepsJa, label).toContain(`「${label}」`);
    }
    const zh = i18n['zh-TW']!;
    const stepsZh = metaZh.howTo.join('');
    for (const label of [zh.client.refPlay, zh.begin, zh.heard, zh.missed, zh.replay, zh.copy, zh.freeTitle]) {
      expect(stepsZh, label).toContain(`「${label}」`);
    }
  });
});
