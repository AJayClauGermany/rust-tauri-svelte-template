# Working in this repository

Rust core, Tauri desktop shell and Svelte frontend, kept separable: the Rust crates and `web/` must each keep working when everything else is deleted. The frontend runs unchanged as a desktop app and as an installable web app.

## Where code goes

| Path             | Contains                                                                           | Must not                                         |
| ---------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------ |
| `crates/core`    | All application logic, with tests                                                  | Depend on Tauri, the CLI or the frontend         |
| `crates/cli`     | Argument parsing and output. Quickest way to run core logic                        | Contain logic                                    |
| `crates/storage` | Key-value storage: a JSON file, or SQLite with the `sqlite` feature                | Depend on Tauri                                  |
| `crates/desktop` | Tauri setup and one-line commands                                                  | Contain logic                                    |
| `web`            | SvelteKit single-page app, using Effect and Tailwind                               | Import `@tauri-apps/*` outside `platform/`       |
| `contracts`      | Example inputs and outputs that Rust and TypeScript implementations must both pass | Be changed without changing both implementations |

## The platform

`web/src/lib/platform/` is the only code that knows where the app runs. `platform.ts` lists what the app may use:

| Service         | Web (`platform/web`) | Desktop (`platform/tauri`)         |
| --------------- | -------------------- | ---------------------------------- |
| `Backend`       | TypeScript           | Rust commands from `app-core`      |
| `KeyValueStore` | `localStorage`       | `app-storage`                      |
| `HttpClient`    | `fetch`              | `fetch` through Rust, without CORS |
| `Notifications` | Notification API     | System notifications               |

Everything else, including components, uses these services. Never call `fetch`, `localStorage` or `Notification` directly, and never check for Tauri.

`contract.ts` describes how every platform must behave. The same checks run in a browser (`pnpm e2e`) and in the real desktop app (`pnpm e2e:desktop`). To add a capability, add it to `platform.ts`, implement it twice (type errors show where) and add a check to the contract.

## Adding a backend feature

1. Write the logic and its tests in `crates/core`. Error enums derive `thiserror::Error` and use `#[serde(tag = "_tag")]`, which makes them Effect errors in TypeScript. Types that reach the frontend also derive `specta::Type` behind the `specta` feature, like `Greeting`.
2. Add a command in `crates/desktop/src/commands.rs` and register it in `ipc()` in `lib.rs`.
3. Run `pnpm bindings` to regenerate `bindings.ts`. Never edit that file.
4. Add the method to `platform/backend.ts`, then to `backend.ts` in `platform/tauri` and `platform/web`. Type checking fails if it disagrees with the Rust types.
5. Put example cases in `contracts/`, and run them from the core tests and `contract.ts`, like `greet.json`.

## Commands

You only need the tools for the part you work on.

| Working on | Needs           | Check                                           | Test                                                      |
| ---------- | --------------- | ----------------------------------------------- | --------------------------------------------------------- |
| Frontend   | Node.js         | `pnpm exec vp check && pnpm --filter web check` | `pnpm --filter web test` and `pnpm e2e`                   |
| Rust       | Rust            | `cargo fmt --check && cargo lint`               | `cargo nextest run --all-features` and `cargo test --doc` |
| Desktop    | Both, and Tauri | `pnpm check`                                    | `pnpm test` and `pnpm e2e:desktop`                        |

- `pnpm check` and `pnpm test` cover all three. `pnpm fix` formats and auto-fixes. Run them before calling a change done.
- `pnpm dev` serves the frontend at http://localhost:5173. `pnpm desktop` runs the desktop app; add `--features sqlite` for SQLite.
- `cargo run -- greet Ada` runs the CLI.
- `pnpm e2e` needs a browser once: `pnpm --filter web exec playwright install --no-shell chromium`.
- `pnpm e2e:desktop` works on Linux with `webkitgtk-webdriver` installed (`webkit2gtk-driver` before Ubuntu 26.04) and skips itself elsewhere. Without a display, use `xvfb-run -a pnpm e2e:desktop`.

## Seeing the frontend

`pnpm look "/some/path"` saves screenshots to `web/.screenshots/`, on desktop and phone, in light and dark, and fails if the page logs an error. Look at them after every visual change. Names after the path are buttons to click first.

Add `?mock=<name>` to switch on a scenario from `web/src/lib/mocks`, for states that are hard to reach. Only the mocked part changes; the rest keeps working. Component tests use the same scenarios.

```bash
pnpm look "/?mock=greet-fails" Greet
```

## Conventions

- Fix lint findings instead of suppressing them. If a suppression is right, use `#[expect(lint, reason = "…")]` in Rust, or a disable comment with a reason in TypeScript.
- Rust: no `unwrap`, `expect`, `panic!` or indexing outside tests. Log with `tracing`.
- TypeScript: Effect 4, which differs from version 3. Its documentation is in `web/node_modules/effect/AGENTS.md`; follow that over memory.
- Test imports come from `vite-plus/test`, or from `@effect/vitest` for `it.effect`. Vite+ documentation is in `node_modules/vite-plus/docs`.
- Style with Tailwind and the colour tokens in `web/src/app.css`, such as `bg-primary`. No shadcn-svelte components are installed. Add one only when asked: `pnpm -C web dlx shadcn-svelte add <name>`.
- Upgrade `typescript`, `vite-plus` and `@effect/tsgo` together; each `@effect/tsgo` release supports specific versions. Likewise the `specta` crates.
