import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      exclude: ['src/**/*.spec.ts'],
      include: ['src/**/utils/**/*.ts'],
    },
    include: ['src/**/*.spec.ts'],
  },
});
