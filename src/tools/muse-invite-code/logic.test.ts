import { describe, expect, it } from 'vitest';
import { ageOf, isValidCode, normalizeCode, pickCode } from './logic';

describe('normalizeCode', () => {
  it('upper-cases and drops spaces, dashes and symbols', () => {
    expect(normalizeCode(' abc-123 ')).toBe('ABC123');
  });

  it('turns full-width letters and digits into ASCII', () => {
    expect(normalizeCode('ＡＢＣ１２３')).toBe('ABC123');
  });

  it('keeps only the code from pasted text', () => {
    expect(normalizeCode('邀請碼：xy12z9')).toBe('XY12Z9');
  });
});

describe('isValidCode', () => {
  it('accepts exactly 6 letters or digits', () => {
    expect(isValidCode('A1B2C3')).toBe(true);
    expect(isValidCode('7K2Q9Z')).toBe(true);
    expect(isValidCode('ABCDE')).toBe(false);
    expect(isValidCode('ABCDEFG')).toBe(false);
    expect(isValidCode('abc123')).toBe(false);
  });
});

describe('pickCode', () => {
  const codes = [
    { code: 'AAAAAA', served: 9 },
    { code: 'BBBBBB', served: 0 },
    { code: 'CCCCCC', served: 4 },
    { code: 'DDDDDD', served: 1 },
    { code: 'EEEEEE', served: 7 },
    { code: 'FFFFFF', served: 2 },
  ];

  it('picks among the least-copied third', () => {
    expect(pickCode(codes, [], () => 0)?.code).toBe('BBBBBB');
    expect(pickCode(codes, [], () => 0.99)?.code).toBe('DDDDDD');
  });

  it('skips codes already tried and returns null when none are left', () => {
    expect(pickCode(codes, ['BBBBBB', 'DDDDDD'], () => 0)?.code).toBe('FFFFFF');
    expect(pickCode(codes, codes.map((c) => c.code))).toBeNull();
  });
});

describe('ageOf', () => {
  const now = Date.parse('2026-12-10T12:00:00Z');

  it('says now under a minute and for future or broken times', () => {
    expect(ageOf('2026-12-10T11:59:30Z', now)).toBe('now');
    expect(ageOf('2026-12-10T12:05:00Z', now)).toBe('now');
    expect(ageOf('nonsense', now)).toBe('now');
  });

  it('uses minutes, hours, then days', () => {
    expect(ageOf('2026-12-10T11:45:00Z', now)).toEqual({ value: -15, unit: 'minute' });
    expect(ageOf('2026-12-10T09:00:00Z', now)).toEqual({ value: -3, unit: 'hour' });
    expect(ageOf('2026-12-08T12:00:00Z', now)).toEqual({ value: -2, unit: 'day' });
  });
});
