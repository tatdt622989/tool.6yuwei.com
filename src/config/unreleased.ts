// Tools that are finished but not online yet. The live site is always built by the Dockerfile, which sets LIVE_SITE=1. That
// build leaves them out everywhere: no page, no links, no entry in the site search, the sitemaps or tools.json, and no data
// files. Any other build (your computer, CI) has them, so they can be tried and tested.

/** Slug → the tool's name. Delete the line to put the tool online, after the condition above it is met. */
export const UNRELEASED: Readonly<Record<string, string>> = {
  // YouTube has to say in writing that a game with public subscriber counts is fine. Its compliance guide says not to
  // "gamify channel performance by ranking or tracking views between different channels, or generally stoking creator
  // rivalries", and does not say whether picking the larger of two counts is part of that. Read 2026-12-25:
  // https://developers.google.com/youtube/terms/developer-policies-guide
  // The exception for games and leaderboards is only for approved analytics services:
  // https://developers.google.com/youtube/terms/derived-metrics-policy
  'youtuber-higher-lower': '誰的訂閱比較多',
};

/** False for the tools above while the live site is being built. */
export function isReleased(slug: string): boolean {
  return !process.env.LIVE_SITE || !Object.hasOwn(UNRELEASED, slug);
}
