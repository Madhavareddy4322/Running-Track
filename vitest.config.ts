import { defineConfig } from 'vitest/config';
import path from 'path';

// Load vite-tsconfig-paths if available, but don't crash if it's not installed in this environment
let plugins = [] as any[];
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const tsconfigPaths = require('vite-tsconfig-paths');
  plugins.push(tsconfigPaths());
} catch (e) {
  // plugin not installed — continue without it
}

export default defineConfig({
  plugins,
  resolve: {
    alias: {
      '@': path.resolve(__dirname),
    },
  },
  test: {
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      reportsDirectory: 'coverage',
      all: true,
      // Exclude tests and mocks from coverage
      exclude: ['tests/**', 'web-mocks/**'],
      // Minimum coverage thresholds (adjust as desired)
      statements: 80,
      branches: 75,
      functions: 80,
      lines: 80,
    },
  },
});
