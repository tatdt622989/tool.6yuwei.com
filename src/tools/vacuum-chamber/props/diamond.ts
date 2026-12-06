import * as THREE from 'three';
import { gemMesh } from '../../../lib/studio3d/gem';
import { brilliantPoints } from '../../../lib/studio3d/shapes';
import { disposeTree, type Make } from './parts';

/** The one nothing happens to: no gas in it, nothing to boil. */
export const make: Make = (ctx) => {
  const H = 0.36;
  const root = new THREE.Group();
  const gem = gemMesh(brilliantPoints(H), new THREE.Vector3(0, 0, 0), ctx.high);
  gem.castShadow = true;
  root.add(gem);
  return {
    root,
    update() {},
    size: () => 1,
    reading: () => ({ kind: 'size', value: 1 }),
    top: () => H,
    happened: () => false,
    dispose: () => disposeTree(root),
  };
};
