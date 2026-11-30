// Both pools for build-time use (meta files, the Tool.astro frontmatter, tests). The page script must not import this file: it
// loads only its own locale's data file, so a page never ships the other pool.
import type { Locale } from '../../i18n/locales';
import type { Region } from './channels';
import tw from './data.json';
import jp from './data.jp.json';
import type { PoolData } from './logic';

export const POOLS: Partial<Record<Locale, PoolData & { region: Region }>> = {
  'zh-TW': { ...(tw as PoolData), region: 'TW' },
  ja: { ...(jp as PoolData), region: 'JP' },
};

export function poolFor(locale: Locale): PoolData & { region: Region } {
  const pool = POOLS[locale];
  if (!pool) throw new Error(`youtuber-gacha has no pool for ${locale}`);
  return pool;
}
