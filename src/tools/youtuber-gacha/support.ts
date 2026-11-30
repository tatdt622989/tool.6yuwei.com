// What this browser and device can show well. Anything that would run badly gets the flat pack, which works everywhere,
// instead of a broken or stuttering 3D stage.

/** Whether to load the 3D stage at all. */
export function canUse3D(): boolean {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  // Data saver or a 2G connection: skip the 3D code (about 150 KB) and its textures.
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (conn?.saveData || /2g/.test(conn?.effectiveType ?? '')) return false;
  try {
    // The 3D library needs WebGL 2. Without a usable GPU the browser falls back to a slow software renderer and reports a
    // "major performance caveat"; that is refused too.
    const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: true });
    if (!gl) return false;
    const ok = gl.getParameter(gl.MAX_TEXTURE_SIZE) >= 2048;
    // Hand the test context back right away; browsers allow only a few at once.
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/** Fails when the promise takes longer than ms, so a slow network gets the flat pack instead of a long spinner. */
export function within<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([promise, new Promise<T>((_, fail) => setTimeout(() => fail(new Error('timeout')), ms))]);
}

/** Whether the browser can play the synthesized sounds (the sound button is hidden otherwise). */
export const hasAudio = () => typeof AudioContext !== 'undefined';
