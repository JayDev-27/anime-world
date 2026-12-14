import js from '@eslint/js'
import globals from 'globals'
export default [
  { ignores: ['dist/**', 'benchmarks/**'] },
  js.configs.recommended,
  { files: ['src/**/*.js'], languageOptions: { globals: globals.browser } },
  { files: ['scripts/*.js'], languageOptions: { globals: { ...globals.node, ...globals.browser } } }
]
