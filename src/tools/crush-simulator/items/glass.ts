import * as THREE from 'three';
import { shellFracture } from '../fracture';
import { ITEMS } from '../logic';
import { makeBrittle, type BrittleLook, type LookArgs } from './brittle';
import type { Make } from './parts';

function glassLook({ H, rand, v }: LookArgs): BrittleLook {
  // Tumbler, tall highball, short heavy rocks glass, flared conical glass.
  const shape = [
    { rb: 0.2, rt: 0.25, h: H, base: 0.05, wall: 0.014, up: 6 },
    { rb: 0.172, rt: 0.188, h: 0.62, base: 0.045, wall: 0.012, up: 7 },
    { rb: 0.226, rt: 0.246, h: 0.36, base: 0.09, wall: 0.017, up: 4 },
    { rb: 0.15, rt: 0.25, h: 0.52, base: 0.04, wall: 0.012, up: 6 },
  ][v.k % 4];
  const { rb, rt, base, wall } = shape;
  const GH = shape.h;
  const prof = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(rb - 0.01, 0),
    new THREE.Vector2(rb, 0.008),
    new THREE.Vector2(rt, GH - 0.004),
    new THREE.Vector2(rt - wall / 2, GH),
    new THREE.Vector2(rt - wall, GH - 0.004),
    new THREE.Vector2(rb - wall, base + 0.006),
    new THREE.Vector2(rb - wall - 0.01, base),
    new THREE.Vector2(0, base - 0.006),
  ];
  const geo = new THREE.LatheGeometry(prof, 72);
  const mat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    transmission: 1,
    roughness: 0.015,
    thickness: 0.09,
    ior: 1.52,
    // Plain soda-lime green first, then other glass tints.
    attenuationColor: new THREE.Color([0xc9eadb, 0xd4e6f7, 0xe4e4e4, 0xe9e2cf][(v.k + Math.floor(v.k / 4)) % 4]),
    attenuationDistance: 0.32,
    specularIntensity: 1,
    envMapIntensity: 1.2,
  });
  return {
    intact: new THREE.Mesh(geo, mat),
    frags: shellFracture({ radiusBottom: rb, radiusTop: rt, height: GH, base, wall, around: 12, up: shape.up }, rand),
    mat,
    textures: [],
    geos: [geo],
    height: GH,
    density: 2.5,
    dust: { count: 260, colors: [0xe8f4f0, 0xffffff], glitter: false },
    clear: true,
  };
}

export const make: Make = (ctx, v, at) => makeBrittle(ctx, ITEMS.glass, v, at, 11, glassLook);
