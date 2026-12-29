import { defineConfig } from "vite-plus";

// Workspace-wide formatting, linting and commit hooks. Build and test settings live in `web/vite.config.ts`.
export default defineConfig({
  fmt: {
    ignorePatterns: [
      "**/bindings.ts",
      "**/wasm/app_wasm*",
      "**/.sqlx/**",
      "web/src/lib/platform/env.ts",
      "docs/rules.d.ts",
      "pnpm-lock.yaml",
    ],
    sortImports: {},
    svelte: true,
  },
  lint: {
    ignorePatterns: [
      "**/bindings.ts",
      "**/wasm/app_wasm*",
      "docs/rules.d.ts",
      // #region template
      // Only makes sense once it is in place. The Template workflow checks it there.
      "scripts/eject/**",
      // #endregion template
      "web/src/lib/platform/env.ts",
    ],
    // `typeCheck` stays off: it cannot read `.svelte` files, so `svelte-check` does all type checking.
    options: { typeAware: true, denyWarnings: true },
    plugins: ["eslint", "typescript", "unicorn", "oxc", "import", "promise", "vitest"],
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    categories: {
      correctness: "error",
      suspicious: "error",
      pedantic: "error",
      perf: "error",
    },
    rules: {
      "import/no-cycle": "error",
      "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
      "typescript/no-explicit-any": "error",
      "typescript/no-non-null-assertion": "error",
      "typescript/no-unnecessary-condition": "error",
      // These misread Effect: services and errors are classes, `Effect.catch` is not a promise,
      // `return yield*` marks a failure, and `undefined` is a value.
      "eslint/max-classes-per-file": "off",
      // Effect gives a schema and its type the same name. TypeScript finds real mistakes.
      "eslint/no-redeclare": "off",
      // Counts every icon.
      "import/max-dependencies": "off",
      "typescript/consistent-return": "off",
      "unicorn/no-useless-undefined": "off",
      "unicorn/prefer-top-level-await": "off",
      "eslint/no-underscore-dangle": ["error", { allow: ["_tag"] }],
      // #region template
      // Marks what `mask init` removes, see docs/template.md.
      "eslint/no-inline-comments": ["error", { ignorePattern: "^ #" }],
      // #endregion template
      // Demands `Readonly<…>` on nearly every callback.
      "typescript/prefer-readonly-parameter-types": "off",
      "vite-plus/prefer-vite-plus-imports": "error",
      "vitest/no-standalone-expect": [
        "error",
        {
          additionalTestBlockFunctions: [
            "it.effect",
            "it.live",
            "it.prop",
            "it.effect.prop",
            "it.live.prop",
          ],
        },
      ],
    },
    overrides: [
      {
        files: ["web/src/**"],
        rules: {
          "eslint/no-restricted-globals": [
            "error",
            {
              globals: [
                { name: "fetch", message: "Use the `HttpClient` service." },
                { name: "localStorage", message: "Use the `KeyValueStore` service." },
                { name: "sessionStorage", message: "Use the `KeyValueStore` service." },
                { name: "Notification", message: "Use the `Notifications` service." },
              ],
              checkGlobalObject: true,
            },
          ],
          "eslint/no-restricted-imports": [
            "error",
            {
              patterns: [
                { group: ["@tauri-apps/**"], message: "Add a service to `platform.ts` instead." },
              ],
            },
          ],
        },
      },
      {
        files: [
          "web/src/lib/platform/**",
          "web/src/service-worker/**", // #installable
          "web/src/**/*.test.ts",
        ],
        rules: { "eslint/no-restricted-globals": "off" },
      },
      {
        files: ["web/src/lib/platform/index.ts", "web/src/lib/platform/tauri/**"],
        rules: { "eslint/no-restricted-imports": "off" },
      },
      {
        files: ["**/*.test.ts"],
        rules: {
          // Tests imitate Tauri, which rejects with plain values.
          "eslint/prefer-promise-reject-errors": "off",
          "typescript/prefer-promise-reject-errors": "off",
        },
      },
      {
        files: ["web/src/main.ts", "**/*.test.ts"],
        // The linter cannot see the types of imported `.svelte` files; `svelte-check` can.
        rules: {
          "typescript/no-unsafe-argument": "off",
          "typescript/no-unsafe-assignment": "off",
        },
      },
      {
        files: ["docs/decisions/**"],
        // archgate rejects rules without the reference.
        rules: { "typescript/triple-slash-reference": "off" },
      },
      {
        files: ["crates/desktop/e2e/**"],
        // WebDriver replies are untyped.
        rules: { "typescript/no-unsafe-type-assertion": "off" },
      },
    ],
  },
  staged: {
    "*.{js,ts,svelte,css,html,json,md,yml,yaml}": "vp check --fix",
    "*.rs": () => "cargo fmt --all",
  },
});
