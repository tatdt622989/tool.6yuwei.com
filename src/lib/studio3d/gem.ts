// Cut diamond. The look of one comes from light bouncing around inside: rays enter through the crown, reflect off the
// pavilion several times and leave in a direction each facet decides. The stone is convex, so the shader follows that
// path exactly, testing the ray against the facet planes, and splits the colours where it leaves (the "fire").
import * as THREE from 'three';
import { ConvexGeometry } from 'three/addons/geometries/ConvexGeometry.js';

/** Most facets one stone or shard may have (the uniform array's size). */
const MAX_PLANES = 96;

/** The facet planes of a convex shape as (outward normal, distance), from its triangles. */
function facets(geo: THREE.BufferGeometry): THREE.Vector4[] {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const found: { p: THREE.Vector4; area: number }[] = [];
  const tri = new THREE.Triangle();
  const n = new THREE.Vector3();
  for (let i = 0; i < pos.count; i += 3) {
    tri.setFromAttributeAndIndices(pos, i, i + 1, i + 2);
    const area = tri.getArea();
    if (area < 1e-9) continue;
    tri.getNormal(n);
    const same = found.find(({ p }) => p.x * n.x + p.y * n.y + p.z * n.z > 0.9998);
    if (same) same.area += area;
    else found.push({ p: new THREE.Vector4(n.x, n.y, n.z, n.dot(tri.a)), area });
  }
  return found
    .sort((a, b) => b.area - a.area)
    .slice(0, MAX_PLANES)
    .map((f) => f.p);
}

const VERT = /* glsl */ `
varying vec3 vPos;
varying vec3 vNor;
varying vec3 vWorld;
void main() {
  vPos = position;
  vNor = normal;
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;

const FRAG = /* glsl */ `
#include <common>
uniform vec4 uPlane[${MAX_PLANES}];
uniform int uCount;
uniform mat4 uInv;
uniform mat3 uRot;
uniform vec3 uAbsorb;
varying vec3 vPos;
varying vec3 vNor;
varying vec3 vWorld;

const float IOR = 2.42;

float panel(vec3 d, vec3 at, vec3 right, vec2 size) {
  float z = dot(d, at);
  if (z <= 0.0) return 0.0;
  vec2 p = abs(vec2(dot(d, right), dot(d, cross(at, right))) / z);
  vec2 e = smoothstep(size + 0.03, size - 0.03, p);
  return e.x * e.y;
}

/* What the stone sees: a dim workshop, softboxes, and a scatter of small hard lamps that make the fire. The camera's
   own dark shape is in there too, which is where a real stone's dark facets come from. */
vec3 room(vec3 d, vec3 eye) {
  vec3 c = mix(vec3(0.035, 0.04, 0.05), vec3(0.2, 0.22, 0.25), smoothstep(-0.2, 1.0, d.y));
  c += vec3(2.1, 2.1, 2.05) * panel(d, normalize(vec3(0.25, 1.0, 0.45)), normalize(vec3(1.0, -0.25, 0.0)), vec2(0.62, 0.3));
  c += vec3(1.5, 1.65, 1.9) * panel(d, normalize(vec3(-1.0, 0.35, 0.35)), normalize(vec3(0.35, 0.0, 1.0)), vec2(0.22, 0.75));
  c += vec3(1.5, 1.4, 1.25) * panel(d, normalize(vec3(1.0, 0.45, 0.2)), normalize(vec3(-0.2, 0.0, 1.0)), vec2(0.2, 0.6));
  c += vec3(0.55, 0.6, 0.7) * panel(d, normalize(vec3(0.0, 0.25, -1.0)), vec3(1.0, 0.0, 0.0), vec2(0.8, 0.3));
  vec2 uv = vec2(atan(d.z, d.x) * 2.2, asin(clamp(d.y, -1.0, 1.0)) * 3.4);
  float h = rand(floor(uv) + 3.1);
  vec2 q = fract(uv) - 0.5 - 0.25 * vec2(h - 0.5, fract(h * 17.0) - 0.5);
  c += vec3(9.0) * step(0.5, h) * step(0.0, d.y) * (1.0 - smoothstep(0.07, 0.13, length(q)));
  return c * mix(1.0, 0.08, smoothstep(0.94, 0.985, dot(d, eye)));
}

/* ci: cosine inside the stone, ct: outside. */
float fresnel(float ci, float ct) {
  float a = (IOR * ci - ct) / (IOR * ci + ct);
  float b = (ci - IOR * ct) / (ci + IOR * ct);
  return 0.5 * (a * a + b * b);
}

vec3 trace(vec3 p, vec3 n, vec3 cam, vec3 eye) {
  vec3 v = normalize(p - cam);
  float ct = max(0.02, -dot(v, n));
  vec3 d = refract(v, n, 1.0 / IOR);
  float f = fresnel(-dot(d, n), ct);
  vec3 col = f * room(uRot * reflect(v, n), eye);
  float left = 1.0 - f;
  float len = 0.0;
  for (int b = 0; b < BOUNCES; b++) {
    float t = 1e5;
    vec3 m = n;
    for (int i = 0; i < ${MAX_PLANES}; i++) {
      if (i >= uCount) break;
      vec4 pl = uPlane[i];
      float k = dot(pl.xyz, d);
      if (k > 1e-4) {
        float s = (pl.w - dot(pl.xyz, p)) / k;
        if (s < t) {
          t = s;
          m = pl.xyz;
        }
      }
    }
    t = max(t, 0.0);
    p += d * t;
    len += t;
    float c = dot(d, m);
    float s2 = 1.0 - c * c;
    if (IOR * IOR * s2 < 1.0) {
      float r = fresnel(c, sqrt(1.0 - IOR * IOR * s2));
      /* Red bends least and blue most, so each colour leaves in its own direction. */
      float most = 0.999 / sqrt(max(1e-4, s2));
      vec3 outR = uRot * refract(d, -m, IOR - 0.035);
      vec3 outG = uRot * refract(d, -m, IOR);
      vec3 outB = uRot * refract(d, -m, min(IOR + 0.05, most));
      col += left * (1.0 - r) * exp(-uAbsorb * len) * vec3(room(outR, eye).r, room(outG, eye).g, room(outB, eye).b);
      left *= r;
      if (left < 0.02) break;
    }
    d = reflect(d, m);
  }
  return min(col + left * 0.12 * exp(-uAbsorb * len), vec3(6.0));
}

void main() {
  vec3 cam = (uInv * vec4(cameraPosition, 1.0)).xyz;
  vec3 eye = normalize(cameraPosition - vWorld);
  vec3 n = normalize(vNor);
  vec3 col;
#if SAMPLES == 4
  /* The edges of the reflections are inside the stone, where the screen's antialiasing cannot see them. */
  vec3 dx = dFdx(vPos);
  vec3 dy = dFdy(vPos);
  col = trace(vPos + dx * 0.125 + dy * 0.375, n, cam, eye);
  col += trace(vPos - dx * 0.375 + dy * 0.125, n, cam, eye);
  col += trace(vPos + dx * 0.375 - dy * 0.125, n, cam, eye);
  col += trace(vPos - dx * 0.125 - dy * 0.375, n, cam, eye);
  col *= 0.25;
#else
  col = trace(vPos, n, cam, eye);
#endif
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** A convex piece of diamond, flat-shaded and ray traced. `absorb` tints it: how much red, green and blue it swallows. */
export function gemMesh(points: THREE.Vector3[], absorb: THREE.Vector3, high: boolean): THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> {
  const geo = new ConvexGeometry(points);
  const planes = facets(geo);
  const inv = new THREE.Matrix4();
  const rot = new THREE.Matrix3();
  const mat = new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    defines: { SAMPLES: high ? 4 : 1, BOUNCES: high ? 7 : 5 },
    uniforms: {
      uPlane: { value: Array.from({ length: MAX_PLANES }, (_, i) => planes[i] ?? new THREE.Vector4()) },
      uCount: { value: planes.length },
      uInv: { value: inv },
      uRot: { value: rot },
      uAbsorb: { value: absorb },
    },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.onBeforeRender = () => {
    inv.copy(mesh.matrixWorld).invert();
    rot.setFromMatrix4(mesh.matrixWorld);
    mat.uniformsNeedUpdate = true;
  };
  return mesh;
}
