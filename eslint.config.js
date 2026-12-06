// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ['dist/*'],
    rules: {
      // Reanimated shared values are intentionally mutated via .value
      'react-hooks/immutability': 'off',
      '@typescript-eslint/no-require-imports': 'off',
    },
  },
]);
