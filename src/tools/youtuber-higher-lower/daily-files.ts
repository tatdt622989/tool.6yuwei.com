// Writes the daily question files the page downloads. Runs in Node (scripts/daily-higher-lower.mjs), never in the browser.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
// @ts-ignore -- Node runs this file as it is and needs the .ts ending.
import { addDays, buildDaily, daysBetween, isDate, isFresh, MAX_AGE_DAYS } from './logic.ts';

type Pool = Parameters<typeof buildDaily>[0];

function dataDate(file: string): unknown {
  try {
    return JSON.parse(readFileSync(file, 'utf8')).updated;
  } catch {
    return undefined;
  }
}

/**
 * Creates the files from today to the last day the pool's counts may be used, and deletes the ones whose counts are more than 30 days old
 * on `today`. A day that already has a file keeps it, so its questions never change, even after the pool is updated.
 * Past days are never filled in: a deleted day would come back with other questions than the ones people shared.
 */
export function writeDailyFiles(pool: Pool, dir: string, today: string): { created: string[]; removed: string[] } {
  mkdirSync(dir, { recursive: true });
  const removed: string[] = [];
  for (const name of readdirSync(dir)) {
    const date = name.replace(/\.json$/, '');
    if (!isDate(date)) continue;
    const updated = dataDate(join(dir, name));
    if (isDate(updated) && addDays(updated, MAX_AGE_DAYS) < today) {
      rmSync(join(dir, name));
      removed.push(date);
    }
  }
  const created: string[] = [];
  if (!isFresh(pool.updated, today)) return { created, removed };
  for (let i = daysBetween(pool.updated!, today); i <= MAX_AGE_DAYS; i++) {
    const date = addDays(pool.updated!, i);
    const daily = buildDaily(pool, date);
    if (!daily) continue;
    const pairs = daily.pairs.map((p) => JSON.stringify(p)).join(',\n');
    try {
      // wx: fails instead of overwriting.
      writeFileSync(join(dir, `${date}.json`), `{"date":"${date}","updated":"${daily.updated}","pairs":[\n${pairs}\n]}\n`, { flag: 'wx' });
      created.push(date);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'EEXIST') throw error;
    }
  }
  return { created, removed };
}
