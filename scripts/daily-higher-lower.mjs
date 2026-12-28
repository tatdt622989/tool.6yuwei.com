#!/usr/bin/env node
// Writes the daily questions of 誰的訂閱比較多 into public/data/youtuber-higher-lower/<date>.json, from the YouTuber 抽卡 pool.
// `pnpm run build` and `pnpm run update:youtubers` run it. Existing days are never overwritten: commit new files, so the next
// build has them. Files whose counts are more than 30 days old are deleted. Writes nothing for the live site while the tool is
// not released (src/config/unreleased.ts).
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { isReleased } from '../src/config/unreleased.ts';
import { writeDailyFiles } from '../src/tools/youtuber-higher-lower/daily-files.ts';
import { taiwanDate } from '../src/tools/youtuber-higher-lower/logic.ts';

const pool = JSON.parse(await readFile(new URL('../src/tools/youtuber-gacha/data.json', import.meta.url), 'utf8'));
const dir = fileURLToPath(new URL('../public/data/youtuber-higher-lower/', import.meta.url));
if (isReleased('youtuber-higher-lower')) {
  const { created, removed } = writeDailyFiles(pool, dir, taiwanDate());
  console.log(`[daily-higher-lower] ${created.length} new days, ${removed.length} expired days removed (counts read ${pool.updated}).`);
} else {
  console.log('[daily-higher-lower] not released yet, no question files written for the live site.');
}
