// Pure, DOM-free logic for the "hearing age" high-frequency tone test: the frequency steps, safe tone levels,
// the test state machine, the frequency -> rough age band table and the share line.
//
// This is entertainment, not audiometry. A browser cannot know how loud a tone really is in the ear, and phone
// speakers, earphones and Bluetooth codecs often cut off somewhere above 16 kHz, so the result says as much about
// the device and the volume as about the listener. The page says so; keep it that way.
//
// Where the age table comes from (it is approximate on purpose):
//   - Wang M, Ai Y, Han Y, Fan Z, Shi P, Wang H. Extended high-frequency audiometry in healthy adults with different
//     age groups. J Otolaryngol Head Neck Surg. 2021;50:52. doi:10.1186/s40463-021-00534-w
//     Share of ears that responded at all, by age group (their Table 2):
//       kHz     21-30   31-40   41-50   51-60   61-70
//       10      100%    100%    100%    100%    97%
//       12.5    100%    100%    93%     82%     74%
//       14      100%    96%     80%     59%     45%
//       16      100%    64%     39%     31%     16%
//       18      78%     20%     2%      3%      0%
//       20      52%     8%      2%      0%      0%
//     The bands below are the familiar "mosquito tone" folk table, kept where it agrees with these response rates:
//     most ears of a band's decade still respond at its frequency, and fewer do in each older decade.
//   - Stelmachowicz PG, Beauchaine KA, Kalberer A, Jesteadt W. Normative thresholds in the 8- to 20-kHz range as a
//     function of age. J Acoust Soc Am. 1989;86(4):1384-1391. (240 subjects aged 10-60; the loss with age is
//     largest at 13-17 kHz.)
//   - Rodríguez Valiente A, Trinidad A, García Berrocal JR, Górriz C, Ramírez Camacho R. Extended high-frequency
//     (9-20 kHz) audiometry reference thresholds in 645 healthy subjects. Int J Audiol. 2014.
//     doi:10.3109/14992027.2014.893375
//     (Thresholds rise with both frequency and age, ages 5-90.)
// Those studies used calibrated audiometers that go far louder than this page ever plays, and people of the same
// age differ a lot. The table is a rough guide for fun and must never be presented as a diagnosis.
import { t } from '../../i18n/format';

// ---------- Tones and levels ----------

/** Reference tone used to set the device volume before the test. */
export const REFERENCE_HZ = 1000;
/** Test tones, low to high. */
export const STEPS_HZ: readonly number[] = [8000, 10000, 12000, 14000, 15000, 16000, 17000, 18000, 19000, 20000];

/**
 * Hard cap for every gain value sent to the audio graph (linear, 1 = digital full scale). 0.25 is about -12 dBFS.
 * Nothing in the tool may play louder than this, whatever the caller asks for.
 */
export const MAX_GAIN = 0.25;
/** Level of the 1 kHz reference tone (about -22 dBFS). */
export const REFERENCE_GAIN = 0.08;
/**
 * Level of the test tones (8 kHz and up). About 10 dB above the reference: the ear needs much more level up there, and
 * the volume is set by ear on the quieter reference tone, so the test tones stay moderate at that volume.
 */
export const TEST_GAIN = MAX_GAIN;
/** Fade in and out of every tone. Switching a sine on or off abruptly makes a click that anyone can hear. */
export const RAMP_SEC = 0.04;
/** The reference tone fades in slowly, so a volume that was left high is noticed before it is loud. */
export const REFERENCE_FADE_SEC = 1.5;
/** The free tone also fades in gently: it can be played without the volume step. */
export const FREE_FADE_SEC = 0.8;
/** The reference tone and the free tone stop by themselves after this long. */
export const MAX_TONE_SEC = 20;
/** A test tone is a few short beeps, which is easier to tell from tinnitus or room noise than one steady tone. */
export const PULSE = { count: 3, onSec: 0.7, offSec: 0.3 } as const;

/** Clamps any gain to [0, MAX_GAIN]. Not-a-number becomes silence. */
export function capGain(gain: number): number {
  if (!Number.isFinite(gain) || gain <= 0) return 0;
  return Math.min(gain, MAX_GAIN);
}

/**
 * Level for a tone of the given frequency: the reference level up to 4 kHz (where the ear is most sensitive), the test
 * level from 8 kHz, and a smooth step in between. Used by the free frequency slider.
 */
export function toneGain(hz: number): number {
  if (!Number.isFinite(hz) || hz <= 0) return 0;
  const lo = 4000;
  const hi = 8000;
  if (hz <= lo) return capGain(REFERENCE_GAIN);
  if (hz >= hi) return capGain(TEST_GAIN);
  // Interpolate in decibels (a straight line on a log scale), so the change sounds even.
  const k = Math.log(hz / lo) / Math.log(hi / lo);
  return capGain(REFERENCE_GAIN * (TEST_GAIN / REFERENCE_GAIN) ** k);
}

/**
 * Highest frequency the audio output can play at this sample rate. A tone cannot exceed half the sample rate, and
 * output filters roll off just below that, so a margin is kept. 44.1 kHz and 48 kHz both allow 20 kHz.
 */
export function maxPlayableHz(sampleRate: number): number {
  if (!Number.isFinite(sampleRate) || sampleRate <= 0) return 0;
  return Math.floor((sampleRate / 2) * 0.92);
}

/** The test steps this output can play. */
export function playableSteps(sampleRate: number, steps: readonly number[] = STEPS_HZ): number[] {
  const max = maxPlayableHz(sampleRate);
  return steps.filter((hz) => hz <= max);
}

export interface Pulse {
  /** Seconds from the start of the tone at which the fade in begins. */
  start: number;
  /** Full level from here ... */
  fullFrom: number;
  /** ... to here. */
  fullTo: number;
  /** Silent again. */
  end: number;
}

/** Timing of the beeps of one test tone, with a fade at both ends of every beep. */
export function pulseSchedule(
  count: number = PULSE.count,
  onSec: number = PULSE.onSec,
  offSec: number = PULSE.offSec,
  rampSec: number = RAMP_SEC,
): { pulses: Pulse[]; total: number } {
  const n = Math.max(0, Math.floor(count));
  const ramp = Math.min(rampSec, onSec / 2);
  const pulses: Pulse[] = [];
  for (let i = 0; i < n; i++) {
    const start = i * (onSec + offSec);
    pulses.push({ start, fullFrom: start + ramp, fullTo: start + onSec - ramp, end: start + onSec });
  }
  return { pulses, total: n === 0 ? 0 : pulses[n - 1].end };
}

// ---------- Free frequency slider ----------

export const FREE_MIN_HZ = 1000;
export const FREE_MAX_HZ = 20000;
export const FREE_STEP_HZ = 100;
export const FREE_DEFAULT_HZ = 8000;

/** Rounds a slider value to the step and keeps it inside the range the output can play. */
export function clampFreeHz(value: number, maxHz: number = FREE_MAX_HZ): number {
  const top = Math.max(FREE_MIN_HZ, Math.floor(Math.min(FREE_MAX_HZ, maxHz) / FREE_STEP_HZ) * FREE_STEP_HZ);
  if (!Number.isFinite(value)) return Math.min(FREE_DEFAULT_HZ, top);
  const stepped = Math.round(value / FREE_STEP_HZ) * FREE_STEP_HZ;
  return Math.min(top, Math.max(FREE_MIN_HZ, stepped));
}

// ---------- Test state machine ----------

/** The test ends early after this many "cannot hear" answers in a row. One miss alone may be a dip in the device. */
export const MISS_LIMIT = 2;

export interface TestState {
  /** Frequencies of this run, low to high. */
  steps: readonly number[];
  /** One answer per finished step: true = heard. */
  answers: readonly boolean[];
  done: boolean;
}

export function createTest(steps: readonly number[] = STEPS_HZ): TestState {
  return { steps: [...steps], answers: [], done: steps.length === 0 };
}

/** Frequency being asked now, or null when the test is over. */
export function currentHz(state: TestState): number | null {
  if (state.done) return null;
  return state.steps[state.answers.length] ?? null;
}

/** Records the answer for the current step and moves on. */
export function answer(state: TestState, heard: boolean): TestState {
  if (state.done) return state;
  const answers = [...state.answers, heard];
  const lastMisses = answers.slice(-MISS_LIMIT);
  const stopEarly = lastMisses.length === MISS_LIMIT && lastMisses.every((a) => !a);
  return { ...state, answers, done: stopEarly || answers.length >= state.steps.length };
}

/** Highest frequency answered "heard", or null when nothing was heard. */
export function highestHeard(state: TestState): number | null {
  let top: number | null = null;
  state.answers.forEach((heard, i) => {
    if (heard) top = state.steps[i];
  });
  return top;
}

// ---------- Result ----------

export type BandId = 'none' | 'seventies' | 'sixties' | 'fifties' | 'forties' | 'thirties' | 'twenties' | 'young';

/**
 * Highest frequency heard -> rough age band. `minHz` is the lowest "highest heard" frequency of the band.
 * Approximate; see the sources at the top of this file.
 */
export const AGE_TABLE: readonly { minHz: number; band: Exclude<BandId, 'none'> }[] = [
  { minHz: 19000, band: 'young' },
  { minHz: 17000, band: 'twenties' },
  { minHz: 16000, band: 'thirties' },
  { minHz: 14000, band: 'forties' },
  { minHz: 12000, band: 'fifties' },
  { minHz: 10000, band: 'sixties' },
  { minHz: 8000, band: 'seventies' },
];

export function bandForHz(hz: number | null): BandId {
  if (hz === null || !Number.isFinite(hz)) return 'none';
  return AGE_TABLE.find((row) => hz >= row.minHz)?.band ?? 'none';
}

export interface TestResult {
  /** Highest frequency heard; null when no tone was heard. */
  topHz: number | null;
  band: BandId;
  /**
   * True when the highest tone this device could play was heard but the full test goes higher, so the real limit may
   * be above `topHz`.
   */
  deviceLimited: boolean;
  /** Every step asked, with its answer. */
  steps: { hz: number; heard: boolean }[];
}

export function summarize(state: TestState, fullSteps: readonly number[] = STEPS_HZ): TestResult {
  const topHz = highestHeard(state);
  const lastStep = state.steps[state.steps.length - 1];
  const fullTop = fullSteps[fullSteps.length - 1];
  return {
    topHz,
    band: bandForHz(topHz),
    deviceLimited: topHz !== null && topHz === lastStep && lastStep < fullTop,
    steps: state.answers.map((heard, i) => ({ hz: state.steps[i], heard })),
  };
}

/** 16000 -> '16', 12500 -> '12.5'. */
export function khzText(hz: number): string {
  return String(Math.round(hz / 100) / 10);
}

/**
 * The line to copy or share. `template` uses {khz}, {band} and {url}; `noneTemplate` (only {url}) is used when no tone
 * was heard, where an age band would be meaningless.
 */
export function shareLine(
  result: Pick<TestResult, 'topHz'>,
  bandLabel: string,
  url: string,
  template: string,
  noneTemplate: string,
): string {
  if (result.topHz === null) return t(noneTemplate, { url });
  return t(template, { khz: khzText(result.topHz), band: bandLabel, url });
}
