import { defineConfig } from "vite-plus";

// Workspace-wide formatting, linting and commit hooks. Build and test settings live in `web/vite.config.ts`.
export default defineConfig({
  fmt: {
    ignorePatterns: ["**/bindings.ts", "pnpm-lock.yaml"],
    sortImports: {},
    svelte: true,
  },
  lint: {
    ignorePatterns: ["**/bindings.ts"],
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
      // Demands `Readonly<…>` on nearly every callback.
      "typescript/prefer-readonly-parameter-types": "off",
      "vite-plus/prefer-vite-plus-imports": "error",
      "vitest/no-standalone-expect": [
        "error",
        { additionalTestBlockFunctions: ["it.effect", "it.live"] },
      ],
    },
    overrides: [
      {
        files: ["**/*.test.ts"],
        rules: {
          // Tests imitate Tauri, which rejects with plain values.
          "eslint/prefer-promise-reject-errors": "off",
          "typescript/prefer-promise-reject-errors": "off",
          // The linter cannot see the types of imported `.svelte` files; `svelte-check` can.
          "typescript/no-unsafe-assignment": "off",
        },
      },
    ],
  },
  staged: {
    "*.{js,ts,svelte,css,html,json,md,yml,yaml}": "vp check --fix",
    "*.rs": () => "cargo fmt --all",
  },
});
