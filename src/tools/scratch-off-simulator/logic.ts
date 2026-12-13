// Pure math for the scratch-off simulator: odds and expected value from a game's published prize table, simulated
// tickets, the red-envelope challenge, and the friend link. No DOM here; Tool.astro draws everything.

export interface PrizeTier {
  /** Prize in NT$. */
  amount: number;
  /** How many tickets of the whole print run win exactly this amount. */
  count: number;
}

export interface Game {
  /** Short stable id used in links and analytics, e.g. "h2000". */
  id: string;
  /** The game's name as Taiwan Lottery prints it. */
  name: string;
  /** Ticket price in NT$. */
  price: number;
  /** Release date, YYYY-MM-DD. */
  released: string;
  /** Tickets in the whole print run. */
  tickets: number;
  /** Every prize tier, largest first. */
  prizes: PrizeTier[];
}

export interface GameStats {
  /** Chance that a ticket wins anything. */
  winRate: number;
  /** Chance that a ticket pays back at least its price. */
  breakEvenRate: number;
  /** Chance that a ticket pays back more than its price. */
  profitRate: number;
  /** Average prize per ticket. */
  expectedPrize: number;
  /** Average prize minus price: what one ticket costs you on average (negative). */
  expectedNet: number;
  /** Of every NT$100 spent, how much comes back on average. */
  returnPer100: number;
  topPrize: number;
  topCount: number;
  /** One top prize per this many tickets. */
  topOneIn: number;
  totalPrize: number;
  winners: number;
}

export function gameStats(game: Game): GameStats {
  let totalPrize = 0;
  let winners = 0;
  let breakEven = 0;
  let profit = 0;
  for (const { amount, count } of game.prizes) {
    totalPrize += amount * count;
    winners += count;
    if (amount >= game.price) breakEven += count;
    if (amount > game.price) profit += count;
  }
  const top = game.prizes[0];
  const expectedPrize = totalPrize / game.tickets;
  return {
    winRate: winners / game.tickets,
    breakEvenRate: breakEven / game.tickets,
    profitRate: profit / game.tickets,
    expectedPrize,
    expectedNet: expectedPrize - game.price,
    returnPer100: (expectedPrize / game.price) * 100,
    topPrize: top.amount,
    topCount: top.count,
    topOneIn: game.tickets / top.count,
    totalPrize,
    winners,
  };
}

/** Problems with a prize table, for the data tests. Empty when the table is usable. */
export function checkGame(game: Game): string[] {
  const issues: string[] = [];
  if (!/^[a-z0-9]{2,12}$/.test(game.id)) issues.push(`${game.id}: id must be 2–12 lowercase letters or digits`);
  if (!Number.isInteger(game.price) || game.price <= 0) issues.push(`${game.id}: price`);
  if (!Number.isInteger(game.tickets) || game.tickets <= 0) issues.push(`${game.id}: tickets`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(game.released)) issues.push(`${game.id}: released`);
  if (game.prizes.length === 0) issues.push(`${game.id}: no prizes`);
  let previous = Infinity;
  let winners = 0;
  for (const { amount, count } of game.prizes) {
    if (!Number.isInteger(amount) || amount <= 0) issues.push(`${game.id}: amount ${amount}`);
    if (!Number.isInteger(count) || count <= 0) issues.push(`${game.id}: count for ${amount}`);
    if (amount >= previous) issues.push(`${game.id}: prizes must be largest first (${amount})`);
    previous = amount;
    winners += count;
  }
  if (winners > game.tickets) issues.push(`${game.id}: more winners than tickets`);
  return issues;
}

/* ---------- Random numbers ---------- */

/** Uniform in [0, 1). */
export type Rng = () => number;

/**
 * xoshiro128**: fast enough for millions of tickets per second. The browser seeds it from crypto.getRandomValues;
 * tests pass a fixed seed.
 */
export function makeRng(seed: ArrayLike<number>): Rng {
  let a = seed[0] >>> 0 || 0x9e3779b9;
  let b = seed[1] >>> 0 || 0x243f6a88;
  let c = seed[2] >>> 0 || 0xb7e15162;
  let d = seed[3] >>> 0 || 0x85a308d3;
  return () => {
    const result = Math.imul(rotl(Math.imul(b, 5), 7), 9) >>> 0;
    const t = b << 9;
    c ^= a;
    d ^= b;
    b ^= c;
    a ^= d;
    c ^= t;
    d = rotl(d, 11);
    return result / 4294967296;
  };
}

function rotl(x: number, k: number): number {
  return (x << k) | (x >>> (32 - k));
}

/** Random integer in [0, n). */
export function randomInt(rng: Rng, n: number): number {
  return Math.floor(rng() * n);
}

/* ---------- Drawing tickets ---------- */

/**
 * Draws tickets from a game's print run. Every ticket is drawn from the full run (with replacement): a run has
 * millions of tickets, so a few thousand draws hardly change what is left, and this keeps every ticket independent,
 * which is how the odds are usually explained.
 */
export class Sampler {
  readonly game: Game;
  /** Running total of winning tickets per tier, largest prize first. */
  private readonly cumulative: number[];

  constructor(game: Game) {
    this.game = game;
    let sum = 0;
    this.cumulative = game.prizes.map(({ count }) => (sum += count));
  }

  /** Index of the tier this ticket wins, or -1 for no prize. */
  drawTier(rng: Rng): number {
    const r = rng() * this.game.tickets;
    const cum = this.cumulative;
    if (r >= cum[cum.length - 1]) return -1;
    let lo = 0;
    let hi = cum.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (r < cum[mid]) hi = mid;
      else lo = mid + 1;
    }
    return lo;
  }

  /** Prize of one ticket in NT$ (0 when it loses). */
  draw(rng: Rng): number {
    const tier = this.drawTier(rng);
    return tier < 0 ? 0 : this.game.prizes[tier].amount;
  }
}

export interface Tally {
  gameId: string;
  tickets: number;
  spent: number;
  won: number;
  /** won − spent */
  net: number;
  /** Winning tickets per tier, same order as game.prizes. */
  tierCounts: number[];
  /** Largest single prize, 0 if nothing won. */
  best: number;
  /** Tickets that paid back at least their price. */
  breakEven: number;
}

export function emptyTally(game: Game): Tally {
  return { gameId: game.id, tickets: 0, spent: 0, won: 0, net: 0, tierCounts: game.prizes.map(() => 0), best: 0, breakEven: 0 };
}

function add(tally: Tally, game: Game, tier: number): void {
  tally.tickets++;
  tally.spent += game.price;
  if (tier >= 0) {
    const amount = game.prizes[tier].amount;
    tally.tierCounts[tier]++;
    tally.won += amount;
    if (amount > tally.best) tally.best = amount;
    if (amount >= game.price) tally.breakEven++;
  }
  tally.net = tally.won - tally.spent;
}

/** Scratch `count` tickets at once. */
export function scratchMany(game: Game, count: number, rng: Rng): Tally {
  const sampler = new Sampler(game);
  const tally = emptyTally(game);
  for (let i = 0; i < count; i++) add(tally, game, sampler.drawTier(rng));
  return tally;
}

/** Stops "until the top prize" runs that somehow go on for ever; far beyond any realistic run. */
export const TOP_RUN_LIMIT = 200_000_000;

/**
 * "Keep scratching until the top prize": call step() repeatedly (a chunk per animation frame) until done.
 * The tally includes the winning ticket.
 */
export class TopRun {
  readonly game: Game;
  readonly tally: Tally;
  done = false;
  private readonly sampler: Sampler;

  constructor(game: Game) {
    this.game = game;
    this.sampler = new Sampler(game);
    this.tally = emptyTally(game);
  }

  step(rng: Rng, maxTickets: number): boolean {
    const { game, tally, sampler } = this;
    for (let i = 0; i < maxTickets && !this.done; i++) {
      const tier = sampler.drawTier(rng);
      add(tally, game, tier);
      if (tier === 0 || tally.tickets >= TOP_RUN_LIMIT) this.done = true;
    }
    return this.done;
  }
}

/* ---------- One ticket's face ---------- */

export const LUCKY_COUNT = 2;
export const CELL_COUNT = 10;
export const NUMBER_MAX = 40;

export interface TicketFace {
  /** The two winning numbers printed at the top. */
  lucky: number[];
  /** Your ten numbers, each with the prize printed under it. */
  cells: { number: number; amount: number; win: boolean }[];
  prize: number;
}

/**
 * Lays out a ticket that pays `prize`: a common "match a winning number" format. A winning ticket has exactly one
 * cell whose number matches and whose amount is the prize; every other cell has a non-matching number and a decoy
 * amount from the same game, so a big decoy can sit on a losing cell just like on a printed ticket.
 */
export function ticketFace(game: Game, prize: number, rng: Rng): TicketFace {
  const lucky = pickDistinct(rng, LUCKY_COUNT, NUMBER_MAX, new Set());
  const others = pickDistinct(rng, CELL_COUNT, NUMBER_MAX, new Set(lucky));
  // Decoys lean towards the small prizes, with an occasional big one to tease.
  const amounts = game.prizes.map((p) => p.amount);
  const decoy = () => {
    const r = rng();
    const pool = r < 0.7 ? amounts.slice(-4) : r < 0.93 ? amounts.slice(-7) : amounts;
    return pool[randomInt(rng, pool.length)];
  };
  const cells = others.map((number) => ({ number, amount: decoy(), win: false }));
  if (prize > 0) {
    const at = randomInt(rng, CELL_COUNT);
    cells[at] = { number: lucky[randomInt(rng, LUCKY_COUNT)], amount: prize, win: true };
  }
  return { lucky, cells, prize };
}

function pickDistinct(rng: Rng, n: number, max: number, taken: Set<number>): number[] {
  const out: number[] = [];
  while (out.length < n) {
    const v = 1 + randomInt(rng, max);
    if (taken.has(v)) continue;
    taken.add(v);
    out.push(v);
  }
  return out;
}

/* ---------- Red-envelope challenge ---------- */

export const BUDGETS = [3_000, 10_000, 30_000] as const;
export type Budget = (typeof BUDGETS)[number];
export const DEFAULT_BUDGET: Budget = 10_000;
export const isBudget = (v: unknown): v is Budget => typeof v === 'number' && (BUDGETS as readonly number[]).includes(v);

export interface Challenge {
  budget: number;
  balance: number;
  tickets: number;
  /** Total of all prizes so far. */
  won: number;
  /** Largest single prize so far. */
  best: number;
  /** Tickets bought per game id, to replay the same purchases for the luck percentile. */
  bought: Record<string, number>;
  /** What the balance would be on average after these same tickets: budget plus each ticket's expected net. */
  expected: number;
  /** The player stopped while they could still buy a ticket. */
  cashedOut: boolean;
}

export function startChallenge(budget: number): Challenge {
  return { budget, balance: budget, tickets: 0, won: 0, best: 0, bought: {}, expected: budget, cashedOut: false };
}

export function canBuy(state: Challenge, game: Game): boolean {
  return !state.cashedOut && state.balance >= game.price;
}

/** Pays for one ticket and adds its prize. Returns the new state (the old one is not changed). */
export function buyTicket(state: Challenge, game: Game, prize: number): Challenge {
  if (!canBuy(state, game)) return state;
  return {
    ...state,
    balance: state.balance - game.price + prize,
    tickets: state.tickets + 1,
    won: state.won + prize,
    best: Math.max(state.best, prize),
    bought: { ...state.bought, [game.id]: (state.bought[game.id] ?? 0) + 1 },
    expected: state.expected + gameStats(game).expectedNet,
  };
}

/** Restores a saved challenge; null when it is not one. */
export function normalizeChallenge(raw: unknown, games: Game[]): Challenge | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Record<string, unknown>;
  const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
  const budget = num(r.budget);
  const balance = num(r.balance);
  const tickets = num(r.tickets);
  const won = num(r.won);
  const best = num(r.best);
  const expected = typeof r.expected === 'number' && Number.isFinite(r.expected) ? r.expected : null;
  if (budget === null || !isBudget(budget) || balance === null || tickets === null || won === null || best === null || expected === null) return null;
  const bought: Record<string, number> = {};
  let count = 0;
  if (r.bought && typeof r.bought === 'object') {
    for (const [id, n] of Object.entries(r.bought as Record<string, unknown>)) {
      if (!games.some((g) => g.id === id) || !Number.isInteger(n) || (n as number) <= 0) return null;
      bought[id] = n as number;
      count += n as number;
    }
  }
  if (count !== tickets) return null;
  return { budget, balance, tickets, won, best, bought, expected, cashedOut: r.cashedOut === true };
}

/**
 * How lucky the player was: the share of simulated players who, buying exactly the same tickets, won less in total
 * (ties count half). 0.73 reads as "luckier than 73% of people".
 */
export function luckPercentile(bought: Record<string, number>, won: number, games: Game[], rng: Rng, runs = 2000): number {
  const plan = games.filter((g) => (bought[g.id] ?? 0) > 0).map((g) => ({ sampler: new Sampler(g), n: bought[g.id] }));
  if (plan.length === 0) return 0.5;
  let below = 0;
  let equal = 0;
  for (let run = 0; run < runs; run++) {
    let total = 0;
    for (const { sampler, n } of plan) for (let i = 0; i < n; i++) total += sampler.draw(rng);
    if (total < won) below++;
    else if (total === won) equal++;
  }
  return (below + equal / 2) / runs;
}

export function cashOut(state: Challenge): Challenge {
  return { ...state, cashedOut: true };
}

/** Over when the player stopped or cannot afford even the cheapest ticket. */
export function isOver(state: Challenge, games: Game[]): boolean {
  return state.cashedOut || games.every((g) => state.balance < g.price);
}

export type Rank = 'god' | 'up' | 'even' | 'half' | 'little' | 'broke';

/** A title for how the money ended up, from the ending balance as a share of the budget. */
export function rankOf(budget: number, balance: number): Rank {
  const r = balance / budget;
  if (r >= 2) return 'god';
  if (r > 1) return 'up';
  if (r === 1) return 'even';
  if (r >= 0.5) return 'half';
  if (balance > 0) return 'little';
  return 'broke';
}

/* ---------- Friend link ---------- */

export const FRAGMENT_KEY = 'sr=';

export interface ChallengeLink {
  budget: number;
  balance: number;
  tickets: number;
}

/** "#sr=10000-3200-23": a friend's result, so the next player starts with the same money. */
export function encodeChallengeLink(link: ChallengeLink): string {
  return `${FRAGMENT_KEY}${link.budget}-${link.balance}-${link.tickets}`;
}

/** Reads a friend link from location.hash; null when it is missing or does not make sense. */
export function decodeChallengeLink(hash: string, maxPrize: number): ChallengeLink | null {
  const raw = hash.replace(/^#/, '');
  if (!raw.startsWith(FRAGMENT_KEY)) return null;
  const m = /^(\d{1,9})-(\d{1,12})-(\d{1,6})$/.exec(raw.slice(FRAGMENT_KEY.length));
  if (!m) return null;
  const [budget, balance, tickets] = m.slice(1).map(Number);
  if (!isBudget(budget)) return null;
  if (tickets < 1 || tickets > budget) return null; // every ticket costs at least NT$1
  if (balance > budget + tickets * maxPrize) return null;
  return { budget, balance, tickets };
}

/* ---------- Money text ---------- */

/** NT$ amounts the way people say them: 3,200 / 5.4 萬 / 24.7 億. Exact below 10,000. */
export function shortMoney(n: number): string {
  const sign = n < 0 ? '-' : '';
  const a = Math.abs(n);
  if (a >= 1e8) return `${sign}${trim(a / 1e8)} 億`;
  if (a >= 1e4) return `${sign}${trim(a / 1e4)} 萬`;
  return sign + Math.round(a).toLocaleString('en-US');
}

function trim(v: number): string {
  const digits = v >= 1000 ? 0 : v >= 100 ? 1 : 2;
  return Number(v.toFixed(digits)).toLocaleString('en-US', { maximumFractionDigits: digits });
}

/* ---------- Look ---------- */

export type Tone = 'gold' | 'red' | 'jade' | 'violet' | 'orange' | 'rose';

/** Ticket colour by price, so the same price always looks the same. */
export function toneOf(price: number): Tone {
  if (price >= 2000) return 'gold';
  if (price >= 1000) return 'red';
  if (price >= 500) return 'jade';
  if (price >= 300) return 'violet';
  if (price >= 200) return 'orange';
  return 'rose';
}

/** Amount printed under a number on the ticket: 500 / 5,000 / 1萬 / 2000萬. */
export function cellMoney(n: number): string {
  if (n >= 10_000 && n % 10_000 === 0) return `${n / 10_000}萬`;
  return n.toLocaleString('en-US');
}
