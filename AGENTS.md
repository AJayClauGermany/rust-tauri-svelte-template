# Working in this repository

Rust core, Tauri desktop shell and Svelte frontend. The frontend runs unchanged as a desktop app and as an installable web app. Both use the same Rust core: through Tauri on the desktop, and as WebAssembly in the browser. `scripts/eject.sh` can still reduce the template to Rust or to web.

## Where code goes

| Path             | Contains                                                                                                      | Must not                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `crates/core`    | All application logic, with tests                                                                             | Depend on Tauri, the CLI or the frontend, or use what browsers lack |
| `crates/cli`     | Argument parsing and output, plus a terminal interface with the `tui` feature. Quickest way to run core logic | Contain logic                                                       |
| `crates/storage` | Key-value storage: a JSON file, or SQLite with the `sqlite` feature                                           | Depend on Tauri                                                     |
| `crates/desktop` | Tauri setup and one-line commands                                                                             | Contain logic                                                       |
| `crates/wasm`    | `app-core` for the browser: one-line functions, and the program behind `cargo wasm`                           | Contain logic                                                       |
| `web`            | SvelteKit single-page app, using Effect and Tailwind                                                          | Import `@tauri-apps/*` outside `platform/`                          |

## The platform

`web/src/lib/platform/` is the only code that knows where the app runs. `platform.ts` lists what the app may use:

| Service         | Web (`platform/web`)      | Desktop (`platform/tauri`)         |
| --------------- | ------------------------- | ---------------------------------- |
| `Backend`       | `app-core` as WebAssembly | `app-core` through Tauri commands  |
| `KeyValueStore` | `localStorage`            | `app-storage`                      |
| `HttpClient`    | `fetch`                   | `fetch` through Rust, without CORS |
| `Notifications` | Notification API          | System notifications               |

Everything else, including components, uses these services. Never call `fetch`, `localStorage` or `Notification` directly, and never check for Tauri.

`contract.ts` describes how every platform must behave. The same checks run in a browser (`pnpm e2e`) and in the real desktop app (`pnpm e2e:desktop`). To add a capability, add it to `platform.ts`, implement it twice (type errors show where) and add a check to the contract.

## Adding a backend feature

1. Write the logic and its tests in `crates/core`. Types that reach the frontend copy the derives of `Greeting`. Error enums also derive `thiserror::Error` and use `#[serde(tag = "_tag")]`, which makes them Effect errors in TypeScript.
2. Expose it twice, in one line each: as a command in `crates/desktop/src/commands.rs`, registered in `ipc()` in `lib.rs`, and as a function in `crates/wasm/src/lib.rs`.
3. Run `pnpm bindings` to regenerate the TypeScript types. Never edit them.
4. Add the method to `platform/backend.ts`, then to `backend.ts` in `platform/tauri` and `platform/web`. Type checking fails if either disagrees with Rust.
5. Add a check to `contract.ts` if the feature uses a new kind of input or output.

## What browsers cannot do

`crates/core` has no files, processes, sockets, threads or system clock. Three checks enforce this:

- `cargo lint` rejects those parts of the standard library, listed in `crates/core/clippy.toml`. A plain build does not: they compile for browsers and fail when called.
- `cargo wasm` fails for crates that do not support browsers. A crate that compiles but fails when called is not caught, so call new ones from `contract.ts`.
- TypeScript fails if a platform lacks something the frontend uses.

For something only the desktop can do, write a crate like `crates/storage`, expose it as a command, and add a service to `platform.ts`. The web needs its own version, such as `localStorage`, or a typed error that the frontend has to handle.

## Choosing crates

Prefer the recommendations of [blessed.rs](https://blessed.rs/crates). These were called successfully in WebAssembly and suit `crates/core`: `argon2`, `futures`, `indexmap`, `itertools`, `jiff`, `rand`, `regex`, `rust_decimal`, `sha2`, `uuid` and, for measuring time, `web-time`. Some need a feature for browsers. Enable it in `crates/wasm`, not in the core: `js` for `jiff` and `uuid`, `wasm_js` for the version of `getrandom` that `rand` uses.

## Commands

You only need the tools for the part you work on.

| Working on | Needs                       | Check                                                | Test                                                      |
| ---------- | --------------------------- | ---------------------------------------------------- | --------------------------------------------------------- |
| Frontend   | Node.js and Rust, not Tauri | `pnpm exec vp check && pnpm --filter web check`      | `pnpm --filter web test` and `pnpm e2e`                   |
| Rust       | Rust                        | `cargo fmt --check && cargo lint && cargo lint-wasm` | `cargo nextest run --all-features` and `cargo test --doc` |
| Desktop    | Both, and Tauri             | `pnpm check`                                         | `pnpm test` and `pnpm e2e:desktop`                        |

- `pnpm check` and `pnpm test` cover all three. `pnpm fix` formats and auto-fixes. Run them before calling a change done.
- `pnpm dev` serves the frontend at http://localhost:5173 and rebuilds the Rust core when it changes. Tests and builds also build it first. `pnpm desktop` runs the desktop app; add `--features sqlite` for SQLite.
- `cargo run -- greet Ada` runs the CLI. `cargo tui` opens the terminal interface.
- `pnpm e2e` needs a browser once: `pnpm --filter web exec playwright install --no-shell chromium`.
- `pnpm e2e:desktop` works on Linux with `webkitgtk-webdriver` installed (`webkit2gtk-driver` before Ubuntu 26.04) and skips itself elsewhere. Without a display, use `xvfb-run -a pnpm e2e:desktop`.

## Seeing the frontend

`pnpm look "/some/path"` saves screenshots to `web/.screenshots/`, on desktop and phone, in light and dark, and fails if the page logs an error. Look at them after every visual change. Names after the path are buttons to click first.

Add `?mock=<name>` to switch on a scenario from `web/src/lib/mocks`, for states that are hard to reach. Only the mocked part changes; the rest keeps working. Component tests use the same scenarios.

```bash
pnpm look "/?mock=greet-fails" Greet
```

## The terminal interface

`crates/cli/src/tui.rs` uses Ratatui. `App` holds the state, `handle` changes it for each key press and `draw` shows it. The tests press keys and compare the whole screen with the text files in `crates/cli/src/snapshots`, so read those to see the design. After an intended change, update them and review the difference:

```bash
INSTA_UPDATE=always cargo nextest run -p app-cli --all-features
```

It is off by default. To always include it, add `default = ["tui"]` to the features in `crates/cli/Cargo.toml`. To remove it, delete `tui.rs`, the snapshots and everything marked `feature = "tui"`.

## Conventions

- Fix lint findings instead of suppressing them. If a suppression is right, use `#[expect(lint, reason = "…")]` in Rust, or a disable comment with a reason in TypeScript.
- Rust: no `unwrap`, `expect`, `panic!` or indexing outside tests. Log with `tracing`.
- TypeScript: Effect 4, which differs from version 3. Its documentation is in `web/node_modules/effect/AGENTS.md`; follow that over memory.
- Test imports come from `vite-plus/test`, or from `@effect/vitest` for `it.effect`. Vite+ documentation is in `node_modules/vite-plus/docs`.
- Style with Tailwind and the colour tokens in `web/src/app.css`, such as `bg-primary`. No shadcn-svelte components are installed. Add one only when asked: `pnpm -C web dlx shadcn-svelte add <name>`.
- Upgrade `typescript`, `vite-plus` and `@effect/tsgo` together; each `@effect/tsgo` release supports specific versions. Likewise the `specta` crates.
