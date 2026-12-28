import { describe, expect, it } from 'vitest';
import { COUNTIES } from './data';
import { betweenShare, clampAge, fromHash, halfOf, largestAge, medianAge, NATION, ROLES, toHash, youngerShare } from './logic';

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);
const county = (name: string) => COUNTIES.find((c) => c.name === name)!.ages;

describe('data', () => {
  it('has 22 counties with 101 ages that add up to the official total', () => {
    expect(COUNTIES).toHaveLength(22);
    for (const c of COUNTIES) expect(c.ages, c.name).toHaveLength(101);
    expect(sum(NATION)).toBe(23_197_511);
  });
  it('matches the numbers said in the video', () => {
    expect([18, 25, 30, 35, 40, 50, 60, 70, 80].map((a) => +youngerShare(NATION, a).toFixed(1))).toEqual([
      13.6, 20.1, 26.2, 33.1, 40, 56.3, 71.5, 86.1, 95.9,
    ]);
    expect(largestAge(NATION)).toBe(45);
    expect(NATION[45] - NATION[47]).toBe(446);
    expect(NATION[100]).toBe(5937);
  });
});

describe('medianAge', () => {
  it('interpolates inside the middle year', () => {
    expect(medianAge([10, 10])).toBe(1);
    expect(medianAge([10, 20, 10])).toBe(1.5);
    expect(+medianAge(NATION).toFixed(1)).toBe(46.3);
    expect(+medianAge(county('嘉義縣')).toFixed(1)).toBe(49.7);
    expect(+medianAge(county('新竹縣')).toFixed(1)).toBe(42.9);
    expect(+medianAge(county('台北市')).toFixed(1)).toBe(48.3);
  });
});

describe('youngerShare and betweenShare', () => {
  it('starts at 0 and never reaches 100', () => {
    expect(youngerShare(NATION, 0)).toBe(0);
    expect(youngerShare(NATION, 100)).toBeLessThan(100);
  });
  it('counts only the people strictly between two ages, in either order', () => {
    expect(betweenShare([10, 10, 10, 10], 0, 3)).toBe(50);
    expect(betweenShare([10, 10, 10, 10], 3, 0)).toBe(50);
    expect(betweenShare([10, 10, 10, 10], 1, 2)).toBe(0);
    expect(betweenShare([10, 10, 10, 10], 2, 2)).toBe(0);
  });
});

describe('halfOf', () => {
  it('puts the middle person\'s year in the middle', () => {
    expect(halfOf(NATION, 45)).toBe('front');
    expect(halfOf(NATION, 46)).toBe('middle');
    expect(halfOf(NATION, 47)).toBe('back');
  });
});

describe('clampAge', () => {
  it('keeps whole years from 0 to 100', () => {
    expect(clampAge(40.9)).toBe(40);
    expect(clampAge(130)).toBe(100);
    expect(clampAge(-1)).toBeNull();
    expect(clampAge(NaN)).toBeNull();
  });
});

describe('link', () => {
  it('comes back the same', () => {
    const people = [{ role: 0, age: 40 }, { role: 3, age: 66 }];
    expect(toHash(people, 5)).toBe('p=0.40_3.66&c=5');
    expect(fromHash('#p=0.40_3.66&c=5')).toEqual({ people, county: 5 });
    expect(fromHash(toHash(people, -1))).toEqual({ people, county: -1 });
  });
  it('drops what it does not know', () => {
    expect(fromHash('')).toBeNull();
    expect(fromHash('#p=<b>')).toBeNull();
    expect(fromHash(`#p=${ROLES.length}.40_0.101_0.30&c=99`)).toEqual({ people: [{ role: 0, age: 30 }], county: -1 });
    expect(fromHash(`#p=${Array(20).fill('0.1').join('_')}`)!.people).toHaveLength(8);
  });
});
