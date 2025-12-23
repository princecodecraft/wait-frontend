import { dirname } from 'path';
import { fileURLToPath } from 'url';
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import { fixupPluginRules } from '@eslint/compat';

// Import plugins directly
import nextPlugin from '@next/eslint-plugin-next';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const eslintConfig = [
  // 1. Global Ignores
  {
    ignores: [
      'node_modules/**',
      '.next/**',
      'out/**',
      'build/**',
      'next-env.d.ts',
      '**/*.d.ts',
      'public/**',
      'coverage/**',
      'dist/**',
      '*.config.mjs',
      'eslint.config.mjs',
      '**/vendor/**',
      'prettier.config.js',
      'next.config.js',
    ],
  },

  // 2. Base JS & TypeScript Configs
  js.configs.recommended,
  ...tseslint.configs.recommended,

  // 3. React & Next.js Configuration (Manual Setup)
  {
    files: [
      'src/**/*.{js,jsx,ts,tsx}',
      'app/**/*.{js,jsx,ts,tsx}',
      'pages/**/*.{js,jsx,ts,tsx}',
      'components/**/*.{js,jsx,ts,tsx}',
    ],
    plugins: {
      // Fix legacy plugins for ESLint 9
      '@next/next': fixupPluginRules(nextPlugin),
      react: fixupPluginRules(reactPlugin),
      'react-hooks': fixupPluginRules(reactHooksPlugin),
    },
    // Manually merge rules from recommended sets
    rules: {
      ...reactPlugin.configs['jsx-runtime'].rules,
      ...reactHooksPlugin.configs.recommended.rules,
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,

      // --- YOUR CUSTOM OVERRIDES ---

      // TypeScript Disables
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/triple-slash-reference': 'off',
      '@typescript-eslint/ban-ts-comment': 'off',
      '@typescript-eslint/no-empty-object-type': 'off',
      '@typescript-eslint/no-require-imports': 'off',
      '@typescript-eslint/no-unused-vars': 'off',

      // Next.js Disables
      '@next/next/no-assign-module-variable': 'off',
      '@next/next/no-img-element': 'off',

      // General
      'no-unused-vars': 'off',
    },
    // Define settings for React plugin detection
    settings: {
      react: {
        version: 'detect',
      },
    },
  },

  // 4. Specific Override for Definition Files
  {
    files: ['next-env.d.ts'],
    rules: {
      '@typescript-eslint/triple-slash-reference': 'off',
    },
  },
];

export default eslintConfig;
