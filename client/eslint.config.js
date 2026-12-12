// Plain ESLint rules, no plugins (same style as server/). ESLint 10 tracks JSX names itself,
// so components used only in JSX count as used.
const browserGlobals = {
  window: "readonly",
  document: "readonly",
  localStorage: "readonly",
  fetch: "readonly",
  console: "readonly",
  setTimeout: "readonly",
  clearTimeout: "readonly",
  setInterval: "readonly",
  clearInterval: "readonly",
  URL: "readonly",
  FormData: "readonly",
  URLSearchParams: "readonly",
  Intl: "readonly",
};

const testGlobals = { global: "readonly", globalThis: "readonly", Response: "readonly", File: "readonly" };

export default [
  { ignores: ["dist/", "node_modules/", "coverage/"] },
  {
    files: ["**/*.{js,jsx}"],
    languageOptions: {
      ecmaVersion: 2023,
      sourceType: "module",
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: browserGlobals,
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": ["error", { args: "none", caughtErrors: "none" }],
      "no-var": "error",
      "prefer-const": "error",
      eqeqeq: "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "no-constant-condition": "error",
    },
  },
  // boot.js runs before any module, as a classic script.
  { files: ["public/boot.js"], languageOptions: { sourceType: "script" }, rules: { "no-var": "off" } },
  { files: ["tests/**/*.{js,jsx}"], languageOptions: { globals: testGlobals } },
];
