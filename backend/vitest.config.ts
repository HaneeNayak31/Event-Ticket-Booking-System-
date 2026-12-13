import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    environment: 'node',
    setupFiles: ['./test-setup.ts'],
    pool: 'forks',
    minWorkers: 1,
    maxWorkers: 1,
  },
});
