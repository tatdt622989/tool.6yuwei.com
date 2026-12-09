// What every thing shares: the interface the stage drives it through. A thing is built standing on y = 0 in its own
// units, roughly real proportions; the stage scales it to fit the basket.
import type * as THREE from 'three';
import type { ThingId } from '../logic';
import type { ColdLook, Rand } from '../parts';

export interface ThingCtx {
  /** A strong device: the finest settings. */
  high: boolean;
  rand: Rand;
}

/** What the heat model says about it right now, plus where it is. */
export interface ThingState {
  where: 'ln2' | 'air';
  core: number;
  surface: number;
  /** Share gone brittle, 0–1. */
  frozen: number;
  /** Share that is ice (watery things), 0–1. */
  ice: number;
  /** The balloon's size, 1 at the start. */
  size: number;
  /** The superconductor is cold enough. */
  sc: boolean;
  /** Warming up after the test: 0 at the start of it, 1 thawed. */
  thaw: number;
  /** Seconds of real time this frame stands for. */
  dt: number;
}

export interface Thing {
  id: ThingId;
  root: THREE.Group;
  /** Footprint radius and height, in its own units. */
  size: { r: number; h: number };
  look: ColdLook;
  /** A closed shape: where it breaks, the cut shows its insides. Thin sheets (petals, leaves) are false. */
  solid: boolean;
  /** How its small broken bits look. */
  chip: { flake: boolean; rough: number; clearcoat?: number; sheen?: number };
  /** Colour of what runs out of it when it is squashed. */
  juice?: number;
  /** Changes of its own, every frame (a balloon shrinking, an egg cracking, a rose wilting). */
  update?(dt: number, s: ThingState): void;
  /** Squashed by a blow while still soft: `k` goes 0–1 over the blow. Default: flattened. */
  squash?(k: number): void;
  /** Its own way of going to pieces for this end, instead of the default (a popped balloon). True if handled. */
  breaks?(end: string): boolean;
  /** Seeds for the big pieces when it breaks apart at the joints (grapes off their stem), in its own space. */
  joints?(): THREE.Vector3[];
  /** Parts that stay on the plate and are not carried (the superconductor's magnet). */
  stay?: THREE.Object3D;
  /** Height of `stay`'s top, in its own units: what this thing rests on once it is set down. */
  base?: number;
  /** Height it floats at over `stay`, in its own units (0 when resting on it). */
  float?(): number;
  /** Its height now, when it changes shape (a balloon going flat). */
  height?(): number;
  dispose(): void;
}

export type Make = (ctx: ThingCtx) => Thing;
