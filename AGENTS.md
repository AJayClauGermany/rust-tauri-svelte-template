# Working in this repository

Rust core, Tauri desktop shell and Svelte frontend, kept separable: `crates/core` and `web/` must each keep working when everything else is deleted.

## Where code goes

| Path             | Contains                                                    | Must not                                  |
| ---------------- | ----------------------------------------------------------- | ----------------------------------------- |
| `crates/core`    | All application logic, with tests                           | Depend on Tauri, the CLI or the frontend  |
| `crates/cli`     | Argument parsing and output. Quickest way to run core logic | Contain logic                             |
| `crates/desktop` | Tauri setup and one-line commands that call `app-core`      | Contain logic                             |
| `web`            | SvelteKit single-page app, using Effect                     | Import `@tauri-apps/*` outside `backend/` |

The frontend reaches the outside world only through the `Backend` service in `web/src/lib/backend/`. `tauri.ts` implements it with the Rust commands; `browser.ts` implements it without Rust, for browser development and tests.

## Adding a feature

1. Write the logic and its tests in `crates/core`. Error enums derive `thiserror::Error` and use `#[serde(tag = "_tag")]`, which makes them Effect errors in TypeScript. Types that reach the frontend also derive `specta::Type` behind the `specta` feature, like `Greeting`.
2. Add a command in `crates/desktop/src/commands.rs` and register it in `ipc()` in `lib.rs`.
3. Run `pnpm bindings` to regenerate `bindings.ts`. Never edit that file.
4. Add the method to `Backend`, then to `tauri.ts` and `browser.ts`. Type checking fails if `Backend` and the Rust types disagree.
5. Build the UI and test it with `Harness.svelte`, as in `Greeter.test.ts`.

## Commands

| Command         | Does                                                                 |
| --------------- | -------------------------------------------------------------------- |
| `pnpm check`    | Formatting, linting and type checking for everything                 |
| `pnpm test`     | All tests                                                            |
| `pnpm fix`      | Format and auto-fix                                                  |
| `pnpm bindings` | Regenerate the TypeScript client                                     |
| `pnpm dev`      | Frontend in the browser at http://localhost:5173, with no Rust build |
| `pnpm desktop`  | The desktop app                                                      |

Rust only: `cargo lint`, `cargo nextest run`, `cargo test --doc` and `cargo run -p app-cli -- greet Ada`. Add `-p app-core` to nextest to skip building Tauri.

Run `pnpm check` and `pnpm test` before calling a change done.

## Conventions

- Fix lint findings instead of suppressing them. If a suppression is right, use `#[expect(lint, reason = "…")]` in Rust, or a disable comment with a reason in TypeScript.
- Rust: no `unwrap`, `expect`, `panic!` or indexing outside tests. Log with `tracing`.
- TypeScript: Effect 4, which differs from version 3. Its documentation is in `web/node_modules/effect/AGENTS.md`; follow that over memory.
- Test imports come from `vite-plus/test`, or from `@effect/vitest` for `it.effect`. Vite+ documentation is in `node_modules/vite-plus/docs`.
- Upgrade `typescript`, `vite-plus` and `@effect/tsgo` together; each `@effect/tsgo` release supports specific versions. Likewise the `specta` crates.
