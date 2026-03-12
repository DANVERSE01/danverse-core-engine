// DANVERSE-SYSTEM — ESLint configuration
// ESLint 8 + TypeScript + React (Vite project template baseline)
// "type": "module" in package.json requires .cjs extension for this file.

module.exports = {
  root: true,
  env: {
    browser: true,
    es2020:  true,
  },
  extends: [
    'eslint:recommended',
    'plugin:@typescript-eslint/recommended',
    'plugin:react-hooks/recommended',
  ],
  ignorePatterns: ['dist', 'dist-electron', '.eslintrc.cjs', 'playwright.config.ts'],
  parser: '@typescript-eslint/parser',
  parserOptions: {
    ecmaVersion: 'latest',
    sourceType: 'module',
  },
  plugins: ['react-refresh'],
  rules: {
    // react-refresh: warn about non-component exports from component files.
    // Toast.tsx legitimately exports the `toast()` helper alongside the component
    // and suppresses this rule with a file-level disable comment.
    'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],

    // TypeScript: unused vars — prefix with _ to explicitly mark intentional.
    // argsIgnorePattern covers unused function parameters.
    // varsIgnorePattern covers exported utility functions prefixed with _.
    '@typescript-eslint/no-unused-vars': [
      'error',
      {
        argsIgnorePattern:           '^_',
        varsIgnorePattern:           '^_',
        caughtErrorsIgnorePattern:   '^_',
        ignoreRestSiblings:          true,
        destructuredArrayIgnorePattern: '^_',
      },
    ],

    // TypeScript: allow explicit `any` with a comment — CONTRIBUTING.md requires justification.
    '@typescript-eslint/no-explicit-any': 'warn',

    // TypeScript: type assertions are used throughout for discriminated union narrowing.
    '@typescript-eslint/consistent-type-assertions': 'off',

    // TypeScript: allow non-null assertion in places the developer controls.
    '@typescript-eslint/no-non-null-assertion': 'off',

    // React Hooks: exhaustive-deps is an error — suppressions are legitimate intentional
    // "mount-only" effects that use eslint-disable-next-line / eslint-disable-line.
    'react-hooks/exhaustive-deps': 'error',

    // Allow empty catch blocks — persistence code swallows storage errors intentionally.
    'no-empty': ['error', { allowEmptyCatch: true }],

    // Allow fallthrough in switch — compiler.ts uses intentional fallthrough.
    'no-fallthrough': 'error',
  },

  overrides: [
    // Test files: relax no-explicit-any (fixtures use `as never` / `as any` for brevity)
    {
      files: ['src/**/__tests__/**/*.ts', 'src/**/*.test.ts', 'src/**/*.test.tsx'],
      rules: {
        '@typescript-eslint/no-explicit-any': 'off',
        '@typescript-eslint/no-non-null-assertion': 'off',
      },
    },
    // Seed files: allow non-null assertions (build-time data)
    {
      files: ['src/seeds/**/*.ts'],
      rules: {
        '@typescript-eslint/no-non-null-assertion': 'off',
      },
    },
  ],
}
