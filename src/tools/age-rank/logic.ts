import { COUNTIES } from './data';

export const MAX_AGE = 100;
/** How many people fit in the line: you and seven more. */
export const MAX_PEOPLE = 8;
export const ROLES = ['我', '另一半', '爸爸', '媽媽', '小孩', '阿公', '阿嬤', '兄弟姊妹', '朋友', '同事'];

export interface Person {
  /** Index into ROLES. Only roles from the list can travel in a link, so no name ever does. */
  role: number;
  age: number;
}

/** Everybody in Taiwan by age: the counties added up. */
export const NATION: number[] = Array.from({ length: MAX_AGE + 1 }, (_, age) =>
  COUNTIES.reduce((sum, c) => sum + c.ages[age], 0),
);

const total = (ages: number[]): number => ages.reduce((a, b) => a + b, 0);

export function clampAge(value: number): number | null {
  if (!Number.isFinite(value) || value < 0) return null;
  return Math.min(MAX_AGE, Math.floor(value));
}

/** Percent of the people who are younger than this age (in full years). */
export function youngerShare(ages: number[], age: number): number {
  return (total(ages.slice(0, age)) / total(ages)) * 100;
}

/** Percent of the people who stand between two ages: older than the lower one and younger than the higher one. */
export function betweenShare(ages: number[], a: number, b: number): number {
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  return (total(ages.slice(lo + 1, hi)) / total(ages)) * 100;
}

/** Age of the person in the exact middle, interpolated inside that person's year of age. */
export function medianAge(ages: number[]): number {
  const half = total(ages) / 2;
  let before = 0;
  for (let age = 0; age < ages.length; age++) {
    if (before + ages[age] >= half) return age + (half - before) / ages[age];
    before += ages[age];
  }
  return ages.length - 1;
}

/** The first age with this many people, i.e. the tallest column. */
export function largestAge(ages: number[]): number {
  return ages.indexOf(Math.max(...ages));
}

/** Which half of the line an age stands in; the year of age that holds the middle person counts as the middle. */
export function halfOf(ages: number[], age: number): 'front' | 'middle' | 'back' {
  const middle = Math.floor(medianAge(ages));
  return age < middle ? 'front' : age > middle ? 'back' : 'middle';
}

/** `p=0.40_3.66&c=5`: role and age of every person, and the county. Everything unknown or out of range is dropped. */
export function toHash(people: Person[], county: number): string {
  const p = people.map((x) => `${x.role}.${x.age}`).join('_');
  return `p=${p}${county >= 0 ? `&c=${county}` : ''}`;
}

export function fromHash(hash: string): { people: Person[]; county: number } | null {
  const q = new URLSearchParams(hash.replace(/^#/, ''));
  const people: Person[] = [];
  for (const part of (q.get('p') ?? '').split('_')) {
    const m = /^(\d{1,2})\.(\d{1,3})$/.exec(part);
    if (!m) continue;
    const role = Number(m[1]);
    const age = Number(m[2]);
    if (role < ROLES.length && age <= MAX_AGE && people.length < MAX_PEOPLE) people.push({ role, age });
  }
  if (!people.length) return null;
  const c = q.get('c');
  const county = c !== null && /^\d{1,2}$/.test(c) && Number(c) < COUNTIES.length ? Number(c) : -1;
  return { people, county };
}
