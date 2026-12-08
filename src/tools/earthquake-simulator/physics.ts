// The house on the shaking table. Floors, furniture and everything that has come loose are rigid bodies in Rapier. A bar
// that still holds is not a body but a beam: it pushes and pulls on what its two ends are fixed to, bends with it, gives
// way for good when bent too far, buckles when squeezed too hard, and snaps. Only then does it turn into loose pieces.
// So nothing about a collapse is scripted: it starts wherever the first bar goes.
import type RAPIER from '@dimforge/rapier3d-compat';
import type { RigidBody, World } from '@dimforge/rapier3d-compat';
import { CALM, LEDGE, NO_GEAR, QUAKE_END, STRENGTHS, deckAt, jointX, jointY, kindOf, lengthOf, levelAt, levels, lineX, onGround, pushAt, tableX, type Bar, type Deck, type Gear, type Joint, type Kind, type Plan, type Rock, type Shake } from './logic';
import { atan2, cos, hypot, sin, tanh } from './exact';
import type { Site, Top } from './sites';

type Rapier = typeof RAPIER;
export type Vec = [number, number, number];
export type Quat = [number, number, number, number];

/** Units per second squared. A storey is 1 unit, so this is about two thirds of a real storey's pace: heavy, but not slow. */
export const G = 6;
const HZ = 240;
export const DT = 1 / HZ;

/** Every plate (floor, roof, road) is this thick and deep, and sticks out a little past its last joints. */
export const SLAB = { h: 0.11, d: 1.12, lip: 0.24 };
export const deckW = (d: Deck) => d.to - d.from + SLAB.lip;
export const deckX = (p: Plan, d: Deck) => (lineX(p, d.from) + lineX(p, d.to)) / 2;
/** How many pieces a plate breaks into. */
export const piecesOf = (d: Deck) => Math.max(2, d.to - d.from);
/** The bars stand just in front of and just behind the floors. */
export const FRAME_Z = SLAB.d / 2 + 0.045;
export const BAR_W = 0.075;
export const TABLE = { h: 0.16, d: 1.75 };
export const tableW = (p: Plan) => p.lines - 1 + 0.7;
/** Left and right edge of a rock: it runs to the edge of the table, or a ledge past its last line. */
export const rockEdges = (p: Plan, r: Rock): [number, number] => [r.from === 0 ? -tableW(p) / 2 : lineX(p, r.from) - LEDGE, r.to === p.lines - 1 ? tableW(p) / 2 : lineX(p, r.to) + LEDGE];
/** The studio floor, under the table and its rails. */
export const GROUND = -0.5;

/** With pads, the table sits this much lower to make room for them and the plate on top. */
export const PADS = { h: 0.26, plate: 0.06, mass: 20, grip: 0.05, spring: 0.16, play: 0.62 };
export const plateEdges = (p: Plan, l: Rock): [number, number] => [lineX(p, l.from) - 0.14, lineX(p, l.to) + 0.14];
/** The heavy ball: radius, rope length, how far it may swing, and how hard its dampers hold it back. */
export const BALL = { r: 0.23, rope: 0.45, swing: 0.36, damp: 0.12 };

/** Stiffness and strength of one bar (there are two of each: front and back). */
const K = {
  axial: 8000,
  bend: { column: 24, beam: 1.2, brace: 1.2 } as Record<Kind, number>,
  /** Sideways towards the viewer the house is held by beams that are not drawn. */
  depth: 150,
  /** Bent past this (radians) a bar stays bent; past `fold` in all, it snaps. */
  yield: { column: 0.018, beam: 0.2, brace: 0.2 } as Record<Kind, number>,
  fold: { column: 0.62, beam: 1.2, brace: 1.2 } as Record<Kind, number>,
  pull: 190,
  /** Squeeze a 1 unit long bar can take; a longer one takes less, with the square of its length. */
  squeeze: 290,
  crush: 230,
};

// ---------- Small vector helpers (plain arrays, reused) ----------

const turn = (q: Quat, v: Vec): Vec => {
  const [x, y, z, w] = q;
  const tx = 2 * (y * v[2] - z * v[1]);
  const ty = 2 * (z * v[0] - x * v[2]);
  const tz = 2 * (x * v[1] - y * v[0]);
  return [v[0] + w * tx + y * tz - z * ty, v[1] + w * ty + z * tx - x * tz, v[2] + w * tz + x * ty - y * tx];
};
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const size = (a: Vec) => Math.sqrt(dot(a, a));

/** Something a bar can be fixed to: the table, the plate on the pads, a floor (or a piece of one), or a joint outside the house. */
export interface Anchor {
  kind: 'table' | 'base' | 'slab' | 'hub';
  /** Which plate (its place in the plan) for slabs, the joint for hubs. */
  id: number;
  rb: RigidBody;
  p: Vec;
  q: Quat;
  v: Vec;
  w: Vec;
  f: Vec;
  t: Vec;
  /** For a slab: which piece of the plate this is (-1 while it is still whole), and how wide. */
  bay: number;
  wide: number;
}

interface End {
  at: Anchor;
  /** Where on the anchor, and which way the unbent bar leaves it (always from a towards b), in the anchor's own axes. */
  r: Vec;
  dir: Vec;
}

/** One bar, front or back. */
export interface Beam {
  bar: number;
  kind: Kind;
  side: 1 | -1;
  length: number;
  ends: [End, End];
  strength: number;
  /** 0 at rest, 1 when about to go. */
  load: number;
  /** The highest load in this run, up to the moment the first bar broke. */
  worst: number;
  buckled: boolean;
  /** How much shorter it has been squeezed for good. */
  short: number;
  /** How far the middle has bowed out (units), for drawing. */
  bow: number;
  damage: number;
  broken: boolean;
  /** Ends and end directions in the world, for drawing. */
  pa: Vec;
  pb: Vec;
  da: Vec;
  db: Vec;
}

/** A loose body to draw: a piece of bar, furniture, something off the roof. */
export interface Loose {
  rb: RigidBody;
  kind: 'stick' | 'thing' | 'top' | 'ball';
  size: Vec;
  /** For sticks: the bar it came from. For things and tops: its place in the building's list. */
  from: number;
  floor: number;
  crushed: boolean;
}

export interface Events {
  snap?(e: Beam, at: Vec): void;
  buckle?(e: Beam): void;
  /** A floor, or a piece of one, landed: how hard (units per second lost in one step). */
  thud?(at: Vec, hard: number, wide: number): void;
  crack?(slab: number, at: Vec): void;
}

// Who bumps into whom: bits are [is | hits].
const FLOOR = 1;
const BIG = 2;
const STICK = 4;
const SMALL = 8;
const groups = (is: number, hits: number) => (is << 16) | hits;

export interface Verdict {
  /** How many levels the house stood through, 0 to STRENGTHS.length. */
  survived: number;
  fell: boolean;
  /** The bar that went first, if any did. */
  first: number | null;
}

export class House {
  readonly world: World;
  readonly table: Anchor;
  /** The plate on the pads, when there are any. */
  readonly base: Anchor | null = null;
  /** The heavy ball while it hangs: where it is, how fast it moves sideways, and where its ropes start. */
  ball: { x: number; v: number; y: number; from: Vec } | null = null;
  slabs: Anchor[] = [];
  hubs = new Map<Joint, Anchor>();
  beams: Beam[] = [];
  loose: Loose[] = [];
  t = 0;
  /** When it came down, or null. */
  fellAt: number | null = null;
  first: number | null = null;
  private left = 0;
  /** Everything the pads carry. */
  private weight = 0;
  /** What holds each top to its plate, while it holds. */
  private bolts: { deck: number; joint: RAPIER.ImpulseJoint }[] = [];
  private seed = 7;

  constructor(
    private R: Rapier,
    readonly site: Site,
    readonly bars: Bar[],
    private on: Events = {},
    readonly gear: Gear = NO_GEAR,
    readonly shake: Shake = 'slow',
  ) {
    const drop = gear.pads ? PADS.h : 0;
    this.world = new R.World({ x: 0, y: -G, z: 0 });
    this.world.timestep = DT;
    const ground = this.world.createRigidBody(R.RigidBodyDesc.fixed());
    this.world.createCollider(R.ColliderDesc.cuboid(20, 1, 20).setTranslation(0, GROUND - drop - 1, 0).setFriction(0.8).setCollisionGroups(groups(FLOOR, 0xffff)), ground);

    const table = this.world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased().setTranslation(0, -drop, 0));
    this.world.createCollider(
      R.ColliderDesc.cuboid(tableW(site) / 2, TABLE.h / 2, TABLE.d / 2).setTranslation(0, -TABLE.h / 2, 0).setFriction(0.9).setCollisionGroups(groups(FLOOR, 0xffff)),
      table,
    );
    for (const rock of site.rocks) {
      const [left, right] = rockEdges(site, rock);
      const shape = R.ColliderDesc.cuboid((right - left) / 2, rock.floor / 2, SLAB.d / 2);
      this.world.createCollider(shape.setTranslation((left + right) / 2, rock.floor / 2, 0).setFriction(0.9).setCollisionGroups(groups(FLOOR, 0xffff)), table);
    }
    this.table = this.anchor('table', 0, table);
    if (gear.pads) this.base = this.anchor('base', 0, this.baseBody());

    site.decks.forEach((d, i) => this.slabs.push(this.anchor('slab', i, this.slabBody(d), -1, deckW(d))));
    for (const m of bars) for (const j of [m.a, m.b]) if (!onGround(site, j) && deckAt(site, j) < 0 && !this.hubs.has(j)) this.hubs.set(j, this.anchor('hub', j, this.hubBody(j)));
    bars.forEach((m, i) => {
      for (const side of [1, -1] as const) this.beams.push(this.beam(m, i, side));
    });
    this.furnish();
    this.read();
    if (gear.ball && site.damper) {
      const from: Vec = [site.damper.x, site.decks[site.damper.deck].floor - SLAB.h, 0];
      this.ball = { x: from[0], v: 0, y: from[1] - BALL.rope, from };
    }
  }

  /** One plate on every stretch of ground, all moving as one and only sideways. */
  private baseBody() {
    const { R, world, site } = this;
    const rb = world.createRigidBody(R.RigidBodyDesc.dynamic().enabledTranslations(true, false, false).lockRotations().setCanSleep(false));
    const list = levels(site);
    for (const l of list) {
      const [left, right] = plateEdges(site, l);
      const shape = R.ColliderDesc.cuboid((right - left) / 2, PADS.plate / 2, SLAB.d / 2).setMass(PADS.mass / list.length);
      world.createCollider(shape.setTranslation((left + right) / 2, l.floor - PADS.plate / 2, 0).setFriction(0.9).setCollisionGroups(groups(FLOOR, BIG | STICK | SMALL)), rb);
    }
    return rb;
  }

  /** Pads slip once they are pushed harder than their grip, and pull back to the middle a little. */
  private slide(base: Anchor) {
    const weight = this.weight * G;
    const off = base.p[0] - this.table.p[0];
    const past = Math.max(0, Math.abs(off) - PADS.play) * Math.sign(off);
    base.f[0] -= weight * (PADS.grip * tanh((base.v[0] - this.table.v[0]) / 0.06) + PADS.spring * off) + 4000 * past;
  }

  /** The ball lags behind the building and drags it back. Its ropes hold it up, dampers hold it back. */
  private swing() {
    const { damper } = this.site;
    const s = this.slabs.find((a) => a.id === damper?.deck && a.bay < 0);
    if (!this.ball || !damper || !s) return;
    const b = this.ball;
    const r = turn(s.q, [damper.x - deckX(this.site, this.site.decks[damper.deck]), -SLAB.h / 2, 0]);
    const spin = cross(s.w, r);
    b.from = [s.p[0] + r[0], s.p[1] + r[1], s.p[2] + r[2]];
    const w = damper.hz * Math.PI * 2;
    const off = b.x - b.from[0];
    const past = Math.max(0, Math.abs(off) - BALL.swing) * Math.sign(off);
    const rate = b.v - s.v[0] - spin[0];
    const F = -damper.mass * (w * w * off + 2 * BALL.damp * w * rate) - 5000 * past - (past ? 60 * rate : 0);
    b.v += (F / damper.mass) * DT;
    b.x += b.v * DT;
    const aside = b.x - b.from[0];
    b.y = b.from[1] - Math.sqrt(Math.max(0.01, BALL.rope * BALL.rope - aside * aside));
    const f: Vec = [-F, -damper.mass * G, 0];
    const t = cross(r, f);
    for (let i = 0; i < 3; i++) {
      s.f[i] += f[i];
      s.t[i] += t[i];
    }
  }

  /** The ropes go, and the ball drops. */
  private letGo() {
    const b = this.ball;
    if (!b) return;
    this.ball = null;
    const { R, world } = this;
    const rb = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(b.x, b.y, b.from[2]).setLinvel(b.v, 0, 0).setAngularDamping(0.3));
    world.createCollider(R.ColliderDesc.ball(BALL.r).setMass(this.site.damper!.mass).setFriction(0.5).setRestitution(0.1).setCollisionGroups(groups(BIG, 0xffff)), rb);
    this.loose.push({ rb, kind: 'ball', size: [BALL.r * 2, BALL.r * 2, BALL.r * 2], from: 0, floor: 0, crushed: false });
  }

  private rand() {
    // A fixed sequence, so the same house always falls the same way.
    this.seed = (this.seed * 16807) % 2147483647;
    return this.seed / 2147483647;
  }

  private anchor(kind: Anchor['kind'], id: number, rb: RigidBody, bay = -1, wide = 0): Anchor {
    const p = rb.translation();
    const q = rb.rotation();
    return { kind, id, rb, bay, wide, p: [p.x, p.y, p.z], q: [q.x, q.y, q.z, q.w], v: [0, 0, 0], w: [0, 0, 0], f: [0, 0, 0], t: [0, 0, 0] };
  }

  /** The top of a plate is level with its joints. */
  private slabBody(d: Deck) {
    const { R, world } = this;
    const rb = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(deckX(this.site, d), d.floor - SLAB.h / 2, 0).setCanSleep(false));
    const n = piecesOf(d);
    for (let b = 0; b < n; b++) world.createCollider(this.slabShape(d).setTranslation((b - (n - 1) / 2) * (deckW(d) / n), 0, 0), rb);
    return rb;
  }

  /** One piece of a plate. */
  private slabShape(d: Deck) {
    const n = piecesOf(d);
    return this.R.ColliderDesc.cuboid(deckW(d) / n / 2, SLAB.h / 2, SLAB.d / 2)
      .setMass(d.mass / n)
      .setFriction(0.75)
      .setRestitution(0.02)
      .setCollisionGroups(groups(BIG, 0xffff));
  }

  private hubBody(j: Joint) {
    const { R, world } = this;
    const rb = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(jointX(this.site, j), jointY(j), 0).enabledTranslations(true, true, false).lockRotations().setCanSleep(false));
    world.createCollider(R.ColliderDesc.ball(0.05).setMass(1.4).setCollisionGroups(groups(STICK, FLOOR)), rb);
    return rb;
  }

  private anchorOf(j: Joint): Anchor {
    if (onGround(this.site, j)) return this.base ?? this.table;
    const d = deckAt(this.site, j);
    return d >= 0 ? this.slabs[d] : this.hubs.get(j)!;
  }

  private beam(m: Bar, i: number, side: 1 | -1): Beam {
    const pa: Vec = [jointX(this.site, m.a), jointY(m.a), FRAME_Z * side];
    const pb: Vec = [jointX(this.site, m.b), jointY(m.b), FRAME_Z * side];
    const length = lengthOf(m);
    const dir: Vec = [(pb[0] - pa[0]) / length, (pb[1] - pa[1]) / length, 0];
    const end = (j: Joint, p: Vec): End => {
      const at = this.anchorOf(j);
      return { at, r: [p[0] - at.p[0], p[1] - at.p[1], p[2] - at.p[2]], dir: [...dir] };
    };
    // Front and back are never quite equally strong, so a collapse twists a little instead of dropping flat.
    const strength = 1 + 0.05 * sin(i * 12.9 + side * 2.1);
    return { bar: i, kind: kindOf(m), side, length, ends: [end(m.a, pa), end(m.b, pb)], strength, load: 0, worst: 0, buckled: false, short: 0, bow: 0, damage: 0, broken: false, pa, pb, da: [...dir], db: [...dir] };
  }

  private furnish() {
    const { R, world } = this;
    this.site.things.forEach((th, i) => {
      const [w, h, d] = th.size;
      const rb = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(th.x, th.floor + h / 2 + 0.001, th.z).setAngularDamping(0.4));
      world.createCollider(R.ColliderDesc.cuboid(w / 2, h / 2, d / 2).setDensity(1.6).setFriction(0.55).setRestitution(0.1).setCollisionGroups(groups(SMALL, 0xffff)), rb);
      this.loose.push({ rb, kind: 'thing', size: th.size, from: i, floor: th.floor, crushed: false });
    });
    this.site.tops.forEach((top, i) => this.bolt(top, i));
    const { decks, tops, things, damper } = this.site;
    this.weight = PADS.mass + (this.gear.ball && damper ? damper.mass : 0) + [...decks, ...tops].reduce((sum, m) => sum + m.mass, 0) + things.reduce((sum, t) => sum + t.size[0] * t.size[1] * t.size[2] * 1.6, 0);
  }

  private bolt(top: Top, i: number) {
    const { R, world, site } = this;
    const deck = site.decks[top.deck];
    const y = deck.floor + top.h / 2;
    const rb = world.createRigidBody(R.RigidBodyDesc.dynamic().setTranslation(top.x, y, 0).setAngularDamping(top.look === 'ball' ? 0.2 : 0));
    const shape = top.look === 'ball' ? R.ColliderDesc.ball(top.r) : R.ColliderDesc.cylinder(top.h / 2, top.r);
    world.createCollider(shape.setMass(top.mass).setFriction(0.5).setRestitution(0.1).setCollisionGroups(groups(BIG, 0xffff)), rb);
    this.loose.push({ rb, kind: 'top', size: [top.r * 2, top.h, top.r * 2], from: i, floor: deck.floor, crushed: false });
    const none = { x: 0, y: 0, z: 0, w: 1 };
    const joint = R.JointData.fixed({ x: top.x - deckX(site, deck), y: (top.h + SLAB.h) / 2, z: 0 }, none, { x: 0, y: 0, z: 0 }, none);
    this.bolts.push({ deck: top.deck, joint: world.createImpulseJoint(joint, this.slabs[top.deck].rb, rb, true) });
  }

  private unbolt(deck: number) {
    this.bolts = this.bolts.filter((b) => {
      if (b.deck === deck) this.world.removeImpulseJoint(b.joint, true);
      return b.deck !== deck;
    });
  }

  private anchors(): Anchor[] {
    return [this.table, ...(this.base ? [this.base] : []), ...this.slabs, ...this.hubs.values()];
  }

  private read() {
    for (const a of this.anchors()) {
      const p = a.rb.translation();
      const q = a.rb.rotation();
      a.p = [p.x, p.y, p.z];
      a.q = [q.x, q.y, q.z, q.w];
      if (a.kind === 'table') continue;
      const v = a.rb.linvel();
      const w = a.rb.angvel();
      a.v = [v.x, v.y, v.z];
      a.w = [w.x, w.y, w.z];
    }
  }

  /** Moves everything on by `dt` seconds, in fixed steps, so the same house does the same on every screen. */
  advance(dt: number) {
    this.left += dt;
    while (this.left >= DT) {
      this.left -= DT;
      this.step();
    }
  }

  /** Once it is down the table slows to a stop instead of shaking the rubble to the end. */
  private push(t: number) {
    const p = pushAt(t);
    return this.fellAt === null ? p : pushAt(Math.min(t, this.fellAt)) * Math.max(0, 1 - Math.max(0, t - this.fellAt - 0.6) / 1.6);
  }

  step() {
    const t = this.t + DT;
    const x = tableX(t, G, this.shake, this.push(t));
    this.table.v = [(x - this.table.p[0]) / DT, 0, 0];
    this.table.rb.setNextKinematicTranslation({ x, y: this.table.p[1], z: 0 });

    for (const a of this.anchors()) a.f = [0, 0, 0], (a.t = [0, 0, 0]);
    const gone: Beam[] = [];
    for (const e of this.beams) if (!e.broken && this.pull(e)) gone.push(e);
    if (this.base) this.slide(this.base);
    this.swing();
    for (const a of this.anchors()) {
      if (a.kind === 'table') continue;
      a.rb.resetForces(true);
      a.rb.resetTorques(true);
      a.rb.addForce({ x: a.f[0], y: a.f[1], z: a.f[2] }, true);
      a.rb.addTorque({ x: a.t[0], y: a.t[1], z: a.t[2] }, true);
    }
    const before = this.slabs.map((s) => s.v[1]);
    const balls = this.loose.filter((l) => l.kind === 'ball' || (l.kind === 'top' && this.site.tops[l.from].look === 'ball')).map((l) => ({ l, v: l.rb.linvel().y }));
    this.world.step();
    this.t = t;
    this.read();
    this.slabs.forEach((s, i) => this.landing(s, before[i]));
    for (const { l, v } of balls) {
      const hard = l.rb.linvel().y - v;
      const p = l.rb.translation();
      if (v < -0.8 && hard > 0.6) this.on.thud?.([p.x, p.y - l.size[1] / 2, p.z], Math.min(2.5, hard), l.size[0]);
    }
    for (const e of gone) this.snap(e);
    this.judge();
  }

  /** Works out what one bar does to its two ends. True when it has had enough. */
  private pull(e: Beam): boolean {
    const [A, B] = e.ends;
    const ra = turn(A.at.q, A.r);
    const rb = turn(B.at.q, B.r);
    const pa = (e.pa = [A.at.p[0] + ra[0], A.at.p[1] + ra[1], A.at.p[2] + ra[2]]);
    const pb = (e.pb = [B.at.p[0] + rb[0], B.at.p[1] + rb[1], B.at.p[2] + rb[2]]);
    const wa = cross(A.at.w, ra);
    const wb = cross(B.at.w, rb);
    const dv: Vec = [B.at.v[0] + wb[0] - A.at.v[0] - wa[0], B.at.v[1] + wb[1] - A.at.v[1] - wa[1], B.at.v[2] + wb[2] - A.at.v[2] - wa[2]];
    const d: Vec = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
    const L = size(d) || 1e-6;
    const c: Vec = [d[0] / L, d[1] / L, d[2] / L];

    // Along the bar: a stiff spring in both directions, until a squeeze bows it out sideways. From then on it holds much
    // less, stays as short as it has been pushed, and only pulls again once it is stretched out straight.
    const stretch = L - e.length;
    const rate = dot(dv, c);
    const stiff = K.axial / e.length;
    const full = Math.min(K.crush, K.squeeze / (e.length * e.length)) * e.strength;
    const limit = e.buckled ? full * Math.max(0.08, 0.4 - (1.6 * e.short) / e.length) : full;
    let F = stiff * ((e.buckled && stretch < 0 ? Math.min(0, stretch + e.short) : stretch) + 0.0016 * rate);
    if (e.buckled && stretch < 0) F = Math.min(0, F);
    if (F < -limit) {
      if (!e.buckled) {
        e.buckled = true;
        this.on.buckle?.(e);
      }
      F = -limit;
      e.short = Math.max(e.short, -stretch - limit / stiff);
      e.damage += Math.max(0, -rate * DT) / e.length / 0.45;
    }
    e.bow = e.buckled ? 0.62 * Math.sqrt(Math.max(0, e.length * e.length - L * L)) : 0;
    const pullLimit = K.pull * e.strength;
    let load = F > 0 ? F / pullLimit : e.buckled ? Math.max(0.75, -F / limit) : -F / limit;

    // Across the bar: how far each end has turned away from the line between the two ends.
    const ea = (e.da = turn(A.at.q, A.dir));
    const eb = (e.db = turn(B.at.q, B.dir));
    const pa1 = cross(ea, c);
    const pb1 = cross(eb, c);
    const wc = cross(c, dv);
    const k = K.bend[e.kind] / e.length;
    const damp = 0.011;
    const Ma: Vec = [0, 0, 0];
    const Mb: Vec = [0, 0, 0];
    for (let i = 0; i < 3; i++) {
      const bend = i === 2 ? k : K.depth / e.length;
      const a = pa1[i] + (i === 2 ? damp : 0.004) * (wc[i] / L - A.at.w[i]);
      const b = pb1[i] + (i === 2 ? damp : 0.004) * (wc[i] / L - B.at.w[i]);
      Ma[i] = bend * (4 * a + 2 * b);
      Mb[i] = bend * (4 * b + 2 * a);
    }
    const M: Vec = [Ma[0] + Mb[0], Ma[1] + Mb[1], Ma[2] + Mb[2]];
    const shear = cross(M, c);

    const fa: Vec = [F * c[0] + shear[0] / L, F * c[1] + shear[1] / L, F * c[2] + shear[2] / L];
    const ta = cross(ra, fa);
    const tb = cross(rb, fa);
    for (let i = 0; i < 3; i++) {
      A.at.f[i] += fa[i];
      B.at.f[i] -= fa[i];
      A.at.t[i] += ta[i] + Ma[i];
      B.at.t[i] += -tb[i] + Mb[i];
    }

    // Bent too far: the steel gives, and stays that way.
    const most = K.yield[e.kind] * e.strength;
    for (const [end, phi] of [
      [A, pa1[2]],
      [B, pb1[2]],
    ] as const) {
      const over = Math.abs(phi) - most;
      load = Math.max(load, (Math.abs(phi) / most) * 0.7);
      if (over <= 0) continue;
      const s = Math.sign(phi) * over;
      const [x, y] = end.dir;
      end.dir = [x * cos(s) - y * sin(s), x * sin(s) + y * cos(s), end.dir[2]];
      e.damage += over / K.fold[e.kind];
    }
    const lean = Math.max(Math.abs(pa1[0]), Math.abs(pb1[0]), Math.abs(pa1[1]), Math.abs(pb1[1]));
    load = Math.max(load, e.damage > 0 ? 0.7 + 0.3 * Math.min(1, e.damage) : 0);
    e.load += (Math.min(1, load) - e.load) * 0.12;
    // Once the first bar has gone everything else is overloaded too, which teaches nothing.
    if (this.first === null && this.fellAt === null) e.worst = Math.max(e.worst, e.load);
    return F > pullLimit || e.damage >= 1 || lean > 0.4 || stretch < -0.35 * e.length;
  }

  /** A bar breaks: it comes off both ends and drops as two pieces. */
  private snap(e: Beam) {
    if (e.broken) return;
    e.broken = true;
    e.load = 1;
    if (this.first === null) e.worst = 1;
    this.first ??= e.bar;
    const { R, world } = this;
    const { pa, pb } = e;
    const at: Vec = [(pa[0] + pb[0]) / 2, (pa[1] + pb[1]) / 2, (pa[2] + pb[2]) / 2];
    this.on.snap?.(e, at);
    const cut = 0.38 + 0.24 * this.rand();
    const L = hypot(pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]) || 1;
    // The pieces are as long as the bar was, even when its ends have been pushed together.
    for (const [end, p, share, s] of [
      [e.ends[0], pa, cut, 1],
      [e.ends[1], pb, 1 - cut, -1],
    ] as const) {
      const len = e.length * share - 0.03;
      const kick = e.bow > 0.02 ? atan2(e.bow, L * share) : 0;
      const ux = (pb[0] - pa[0]) / L;
      const uy = (pb[1] - pa[1]) / L;
      const tilt = atan2(uy * s, ux * s) + kick * s * (e.side * 0.5);
      const dir: Vec = [cos(tilt), sin(tilt), 0];
      const half = (tilt - Math.PI / 2) / 2;
      const v = end.at.v;
      const rb = world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(p[0] + (dir[0] * len) / 2, p[1] + (dir[1] * len) / 2, p[2] + 0.02 * e.side)
          .setRotation({ x: 0, y: 0, z: sin(half), w: cos(half) })
          .setLinvel(v[0] * 0.8 + (this.rand() - 0.5) * 0.5, v[1] * 0.5 + this.rand() * 0.4, e.side * (0.35 + 0.8 * this.rand()))
          .setAngvel({ x: (this.rand() - 0.5) * 5, y: (this.rand() - 0.5) * 4, z: (this.rand() - 0.5) * 5 })
          .setAngularDamping(0.5),
      );
      world.createCollider(R.ColliderDesc.cuboid(BAR_W / 2, len / 2, BAR_W / 2).setDensity(5).setFriction(0.6).setRestitution(0.15).setCollisionGroups(groups(STICK, FLOOR | BIG | SMALL)), rb);
      this.loose.push({ rb, kind: 'stick', size: [BAR_W, len, BAR_W], from: e.bar, floor: 0, crushed: false });
    }
    // A joint outside the house with nothing left on it drops.
    for (const [j, hub] of this.hubs) {
      if (this.beams.some((b) => !b.broken && b.ends.some((x) => x.at === hub))) continue;
      world.removeRigidBody(hub.rb);
      this.hubs.delete(j);
    }
  }

  /** A floor that stops dead has hit something: say so, and break it if it hit hard. */
  private landing(s: Anchor, before: number) {
    const hard = s.v[1] - before;
    if (before > -0.5 || hard < 0.35) return;
    this.on.thud?.(s.p, hard, s.wide);
    if (s.bay < 0 && hard > 0.9) this.cracks.push(s);
  }
  private cracks: Anchor[] = [];

  private crack(s: Anchor) {
    const { R, world } = this;
    const deck = this.site.decks[s.id];
    const bays = piecesOf(deck);
    const w = s.wide / bays;
    this.unbolt(s.id);
    const parts = Array.from({ length: bays }, (_, b) => {
      const off: Vec = [(b - (bays - 1) / 2) * w, 0, 0];
      const r = turn(s.q, off);
      const spin = cross(s.w, r);
      const rb = world.createRigidBody(
        R.RigidBodyDesc.dynamic()
          .setTranslation(s.p[0] + r[0], s.p[1] + r[1], s.p[2] + r[2])
          .setRotation({ x: s.q[0], y: s.q[1], z: s.q[2], w: s.q[3] })
          .setLinvel(s.v[0] + spin[0], s.v[1] + spin[1], s.v[2] + spin[2])
          .setAngvel({ x: s.w[0] + (this.rand() - 0.5) * 0.4, y: s.w[1] + (this.rand() - 0.5) * 0.3, z: s.w[2] + (b - (bays - 1) / 2) * -0.5 + (this.rand() - 0.5) * 0.8 }),
      );
      world.createCollider(this.slabShape(deck), rb);
      const a = this.anchor('slab', s.id, rb, b, w);
      a.v = [s.v[0], s.v[1], s.v[2]];
      a.w = [...s.w];
      return a;
    });
    for (const e of this.beams) {
      for (const end of e.ends) {
        if (end.at !== s) continue;
        const b = Math.max(0, Math.min(bays - 1, Math.floor(end.r[0] / w + bays / 2)));
        end.at = parts[b];
        end.r = [end.r[0] - (b - (bays - 1) / 2) * w, end.r[1], end.r[2]];
      }
    }
    world.removeRigidBody(s.rb);
    this.slabs.splice(this.slabs.indexOf(s), 1, ...parts);
    this.on.crack?.(s.id, s.p);
  }

  private judge() {
    for (const s of this.cracks.splice(0)) if (this.slabs.includes(s)) this.crack(s);
    let down = false;
    for (const s of this.slabs) {
      const tilt = 1 - 2 * (s.q[0] * s.q[0] + s.q[2] * s.q[2]);
      const drop = this.site.decks[s.id].floor - SLAB.h / 2 - s.p[1];
      // A long plate is down as soon as one end of it is.
      const end = (Math.abs(2 * (s.q[0] * s.q[1] + s.q[2] * s.q[3])) * s.wide) / 2;
      if (drop > 0.3 || tilt < 0.965 || (s.bay < 0 && drop + end > 0.6)) down = true;
      if (tilt < 0.9) this.unbolt(s.id);
    }
    if (down && this.fellAt === null) {
      this.fellAt = this.t;
      // A round tank comes off at once, and rolls.
      for (const top of this.site.tops) if (top.look === 'ball') this.unbolt(top.deck);
      this.letGo();
    }
    if (this.fellAt === null) return;
    // Furniture under a floor that has come down is gone.
    for (const l of this.loose) {
      if (l.kind !== 'thing' || l.crushed) continue;
      const p = l.rb.translation();
      const { x, y, z, w } = l.rb.rotation();
      // How tall it stands right now, upright or tipped over.
      const tall = Math.abs(2 * (x * y + z * w)) * l.size[0] + Math.abs(1 - 2 * (x * x + z * z)) * l.size[1] + Math.abs(2 * (y * z - x * w)) * l.size[2];
      for (const s of this.slabs) {
        if (this.site.decks[s.id].floor !== l.floor + 1) continue;
        const gap = s.p[1] - SLAB.h / 2 - (p.y - tall / 2);
        const over = Math.abs(p.x - s.p[0]) < s.wide / 2 + 0.05 && Math.abs(p.z - s.p[2]) < SLAB.d / 2;
        if (over && gap > -0.2 && gap < tall * 0.94) {
          l.crushed = true;
          this.world.removeRigidBody(l.rb);
          break;
        }
      }
    }
  }

  /** The run is over: the shaking has stopped, or the rubble has. */
  get over(): boolean {
    return this.fellAt !== null ? this.t > this.fellAt + 3.2 : this.t > QUAKE_END + CALM;
  }

  get verdict(): Verdict {
    const fell = this.fellAt !== null;
    const level = levelAt(this.fellAt ?? this.t);
    // Coming down after the last level still counts as not getting through it.
    return { fell, first: this.first, survived: Math.max(0, Math.min(STRENGTHS.length - (fell ? 1 : 0), level)) };
  }

  dispose() {
    this.world.free();
  }
}
