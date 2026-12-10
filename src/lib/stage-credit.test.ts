import { describe, expect, it } from 'vitest';
import { localePath } from '../i18n/locales';
import { stageCreditLabel } from './stage-credit';

const SITE = 'https://tool.6yuwei.com';

describe('stageCreditLabel', () => {
  it('drops the protocol and the trailing slash', () => {
    expect(stageCreditLabel(SITE, '/prize-draw/')).toBe('tool.6yuwei.com/prize-draw');
  });
  it('keeps the locale prefix of the page', () => {
    expect(stageCreditLabel(SITE, localePath('zh-TW', '/bingo/'))).toBe('tool.6yuwei.com/bingo');
    expect(stageCreditLabel(SITE, localePath('en', '/spin-wheel/'))).toBe('tool.6yuwei.com/en/spin-wheel');
    expect(stageCreditLabel(SITE, localePath('ja', '/amidakuji/'))).toBe('tool.6yuwei.com/ja/amidakuji');
    expect(stageCreditLabel(SITE, localePath('es', '/gift-exchange/'))).toBe('tool.6yuwei.com/es/gift-exchange');
  });
  it('accepts a URL object and a site with a trailing slash', () => {
    expect(stageCreditLabel(new URL(`${SITE}/`), '/ichiban-kuji/')).toBe('tool.6yuwei.com/ichiban-kuji');
  });
});
