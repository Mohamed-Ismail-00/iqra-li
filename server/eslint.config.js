// Plain ESLint rules, no plugins. Globals are listed by hand.
const nodeGlobals = {
  require: "readonly",
  module: "writable",
  process: "readonly",
  console: "readonly",
  __dirname: "readonly",
  Buffer: "readonly",
  setTimeout: "readonly",
  clearTimeout: "readonly",
  URL: "readonly",
  fetch: "readonly",
  FormData: "readonly",
  Blob: "readonly",
};

const jestGlobals = {
  describe: "readonly",
  test: "readonly",
  expect: "readonly",
  beforeAll: "readonly",
  afterAll: "readonly",
  beforeEach: "readonly",
  afterEach: "readonly",
  jest: "readonly",
};

module.exports = [
  { ignores: ["node_modules/", "coverage/"] },
  {
    files: ["**/*.js"],
    languageOptions: { ecmaVersion: 2023, sourceType: "commonjs", globals: nodeGlobals },
    rules: {
      "no-undef": "error",
      // Express needs (req, res, next) in that order even when one is not used.
      "no-unused-vars": ["error", { args: "none" }],
      "no-var": "error",
      "prefer-const": "error",
      eqeqeq: "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      "no-constant-condition": "error",
    },
  },
  { files: ["tests/**/*.js"], languageOptions: { globals: jestGlobals } },
];
