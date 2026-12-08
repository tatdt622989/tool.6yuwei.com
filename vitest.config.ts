import { defineConfig } from 'vitest/config';

// The deploy server runs the tests while it builds, several times slower than a laptop, so the default 5 seconds is too short.
export default defineConfig({ test: { testTimeout: 60_000 } });
