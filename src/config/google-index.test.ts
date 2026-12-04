import { describe, expect, it } from 'vitest';
import { isGoogleIndexable } from './google-index';

describe('isGoogleIndexable', () => {
  it('skips unit-pair and category pages in every locale', () => {
    expect(isGoogleIndexable('/convert/cm-to-inch/')).toBe(false);
    expect(isGoogleIndexable('/category/finance/')).toBe(false);
    expect(isGoogleIndexable('/en/category/finance/')).toBe(false);
    expect(isGoogleIndexable('/ja/category/party/')).toBe(false);
  });

  it('keeps tools, home and fixed pages', () => {
    expect(isGoogleIndexable('/')).toBe(true);
    expect(isGoogleIndexable('/en/')).toBe(true);
    expect(isGoogleIndexable('/gift-exchange/')).toBe(true);
    expect(isGoogleIndexable('/en/gift-exchange/')).toBe(true);
    expect(isGoogleIndexable('/ja/ichiban-kuji/')).toBe(true);
    expect(isGoogleIndexable('/about/')).toBe(true);
  });

  it('matches whole path segments only', () => {
    // A tool slug that merely starts with "convert" or "category" is not caught.
    expect(isGoogleIndexable('/converter-guide/')).toBe(true);
    expect(isGoogleIndexable('/categoryless/')).toBe(true);
  });

  it('accepts full URLs, as the sitemap filter passes them', () => {
    expect(isGoogleIndexable('https://tool.6yuwei.com/en/category/finance/')).toBe(false);
    expect(isGoogleIndexable('https://tool.6yuwei.com/en/secret-santa-generator/')).toBe(true);
  });
});
