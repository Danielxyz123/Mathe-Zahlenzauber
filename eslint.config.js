/* Code-Prüfung (ESLint). Aufruf: npm run lint
   Ziel: echte Fehler finden und Sprachmittel verbieten, die Safari 15 (iPad/iPhone) nicht kann.
   Die Spieldateien sind klassische Skripte mit gemeinsamen Globals (ZZ, G …), daher kein no-undef. */
'use strict';
const esx = require('eslint-plugin-es-x');

const FEHLERREGELN = {
  'no-dupe-keys': 'error', 'no-dupe-args': 'error', 'no-duplicate-case': 'error', 'no-unreachable': 'error',
  'no-redeclare': 'error', 'no-const-assign': 'error', 'no-func-assign': 'error', 'no-self-assign': 'error',
  'no-self-compare': 'error', 'valid-typeof': 'error', 'use-isnan': 'error', 'no-unsafe-finally': 'error',
  'no-unsafe-negation': 'error', 'no-debugger': 'error', 'no-sparse-arrays': 'error', 'no-compare-neg-zero': 'error',
  'no-dupe-else-if': 'error', 'no-import-assign': 'error', 'no-loss-of-precision': 'error', 'no-empty-character-class': 'error',
  'no-invalid-regexp': 'error', 'no-unused-private-class-members': 'error', 'eqeqeq': ['error', 'smart']
};

module.exports = [
  { ignores: ['release/**', 'node_modules/**', 'bilder/**', 'tools/**'] },
  // Spiel und Seiten: läuft im Browser, muss Safari 15 können (ES2021, ohne Lookbehind in RegExp)
  {
    files: ['**/*.js'],
    ignores: ['eslint.config.js', 'tests/ci.js'],
    languageOptions: { ecmaVersion: 2021, sourceType: 'script' },
    plugins: { 'es-x': esx },
    rules: Object.assign({}, esx.configs['flat/restrict-to-es2021'].rules, FEHLERREGELN, {
      'es-x/no-regexp-lookbehind-assertions': 'error'
    })
  },
  // Werkzeuge für Node (nicht im Browser)
  {
    files: ['eslint.config.js', 'tests/ci.js'],
    languageOptions: { ecmaVersion: 2022, sourceType: 'commonjs' },
    rules: FEHLERREGELN
  }
];
