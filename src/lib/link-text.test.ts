import { afterEach, describe, expect, it, vi } from 'vitest';
import { decodeLinkText, encodeLinkText } from './link-text';

const TEXT = '第 3 課\napple\t蘋果\ngive up\t放棄 🍎 café 한';

describe('text in a share link', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('comes back unchanged and uses only characters that need no escaping', async () => {
    const code = await encodeLinkText(TEXT);
    expect(code).toMatch(/^y[\w-]+$/);
    expect(await decodeLinkText(code, 10_000)).toBe(TEXT);
  });
  it('still opens links that were shared earlier', async () => {
    expect(await decodeLinkText('ySywoyEnlfDGju6EPAA', 10_000)).toBe('apple\t蘋果');
    expect(await decodeLinkText('xYXBwbGUJ6JiLgI4', 10_000)).toBe('apple\t蘋果');
  });
  it('works where the browser cannot compress, and such a browser can open compressed links', async () => {
    const code = await encodeLinkText(TEXT);
    vi.stubGlobal('CompressionStream', undefined);
    vi.stubGlobal('DecompressionStream', undefined);
    const longer = await encodeLinkText(TEXT);
    expect(longer[0]).toBe('x');
    expect(await decodeLinkText(longer, 10_000)).toBe(TEXT);
    expect(await decodeLinkText(code, 10_000)).toBe(TEXT);
  });
  it('refuses broken codes and anything that unpacks beyond the limit', async () => {
    await expect(decodeLinkText('', 100)).rejects.toThrow();
    await expect(decodeLinkText('zAAAA', 100)).rejects.toThrow();
    await expect(decodeLinkText('y!!!', 100)).rejects.toThrow();
    const long = await encodeLinkText('a'.repeat(101));
    await expect(decodeLinkText(long, 100)).rejects.toThrow('too large');
    expect(await decodeLinkText(long, 101)).toHaveLength(101);
  });
});
