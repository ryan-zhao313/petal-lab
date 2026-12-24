import js from '@eslint/js';
import reactHooks from 'eslint-plugin-react-hooks';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results'] },
  js.configs.recommended,
  {
    files: ['scripts/**'],
    languageOptions: { globals: { process: 'readonly', console: 'readonly', crypto: 'readonly', Buffer: 'readonly', TextEncoder: 'readonly' } },
  },
  tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
);
