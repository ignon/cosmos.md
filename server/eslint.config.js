import js from '@eslint/js'
import globals from 'globals'

export default [
  { ignores: ['node_modules/', 'public/'] },
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: globals.node
    },
    rules: {
      'indent': ['error', 2],
      'linebreak-style': ['error', 'unix'],
      'no-cond-assign': 'off',
      'quotes': ['error', 'single'],
      'semi': ['error', 'never']
    }
  },
  {
    files: ['**/*.spec.js', '**/*.test.js'],
    languageOptions: { globals: globals.jest }
  }
]
