import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      // DEPOIS
      {
        test: {
          name: 'unit',
          environment: 'node',
          include: ['tests/unit/**/*.test.ts'],
          env: {
            TZ: 'America/Sao_Paulo',
          },
        },
      },
      {
        test: {
          name: 'integration',
          environment: 'node',
          include: ['tests/integration/**/*.test.ts'],
          setupFiles: ['tests/integration/setup.ts'],
          fileParallelism: false,
          testTimeout: 15000,
          hookTimeout: 30000,
          env: {
            TZ: 'UTC',
          },
        },
      },
      {
        test: {
          name: 'frontend',
          environment: 'jsdom',
          include: ['tests/frontend/**/*.test.ts'],
        },
      },
    ],
  },
});
