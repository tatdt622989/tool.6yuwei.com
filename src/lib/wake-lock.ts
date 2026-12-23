// Keeps the screen on while a timer runs, so that a phone does not lock and miss the alarm.

/**
 * Returns a function to call whenever the running state may have changed. The browser drops the lock
 * when the visitor leaves the tab, so it is asked for again when they come back.
 */
export function keepScreenOn(running: () => boolean): () => void {
  let lock: WakeLockSentinel | null = null;
  let asking = false;

  async function sync(): Promise<void> {
    if (!('wakeLock' in navigator) || asking) return;
    try {
      if (running() && !lock && document.visibilityState === 'visible') {
        asking = true;
        const got = await navigator.wakeLock.request('screen');
        asking = false;
        lock = got;
        got.addEventListener('release', () => {
          if (lock === got) lock = null;
        });
        if (!running()) void sync(); // stopped while the browser was still answering
      } else if (!running() && lock) {
        const held = lock;
        lock = null;
        await held.release();
      }
    } catch {
      asking = false; // not allowed (battery saver); the timer still works
    }
  }

  document.addEventListener('visibilitychange', () => void sync());
  return () => void sync();
}
