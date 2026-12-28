# Tasks

## 1. The shapes

- [x] 1.1 Replace SvelteKit with plain Svelte. The end-to-end tests pass in the browser and in the desktop app.
- [x] 1.2 Eject to a static site, a server, or a server with remote functions. Each passes its checks, component tests and end-to-end tests.
- [x] 1.3 Record the decision as ARCH-003.

## 2. What got in the way

- [x] 2.1 Run component tests in Chromium. All existing ones pass.
- [x] 2.2 Allow types from Rust in `platform/`. Fallow accepts a type and rejects a function.
- [x] 2.3 Switch off `no-redeclare` and `max-dependencies`, which misread Effect and icons, and `unused-class-members` for state in `*.svelte.ts`.
- [x] 2.4 Let drafts lack specs. A feature with only a proposal passes, and fails with `DOCS_COMPLETE=true`.
- [x] 2.5 Set up without mise. The script installed missing tools in a cloud session.
- [x] 2.6 Compile for macOS and Windows, in the Platforms workflow.
- [x] 2.7 Update `zbus`, and explain the advisory that is left. `cargo deny check` passes.

## 3. Explain it

- [x] 3.1 Write the recipes, linking to code that works, and describe the shapes in README.md and AGENTS.md.
