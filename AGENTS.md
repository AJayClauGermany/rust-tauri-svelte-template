# Working in this repository

<!-- #region template -->

This is a template. Every change also has to work in its other shapes, and in the projects made from it: read [docs/template.md](docs/template.md) first. Comments such as `#region example` mark what `mask init` or `mask eject` removes.

<!-- #endregion template -->
<!-- #region tauri -->

Svelte shows the interface, and Rust does everything else: through Tauri on the desktop, and as WebAssembly in browsers. There is no SvelteKit, and so no server code in TypeScript. [ARCH-003](docs/decisions/ARCH-003-sveltekit-only-without-rust.md) says why.

<!-- #endregion tauri -->

## Where code goes

| Path             | Contains                                                                            | Must not                                                             |
| ---------------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `crates/core`    | All application logic, with tests                                                   | Depend on the crates below, or use what browsers lack <!-- #rust --> |
| `crates/cli`     | Argument parsing and output. Quickest way to run core logic                         | Contain logic <!-- #rust -->                                         |
| `crates/storage` | Key-value storage: a JSON file, or SQLite with the `sqlite` feature                 | Depend on Tauri <!-- #rust -->                                       |
| `crates/desktop` | Tauri setup and one-line commands                                                   | Contain logic <!-- #tauri -->                                        |
| `crates/env`     | Environment variables as a Rust type, generated from `.env.schema`                  | Be edited by hand, or used by the core <!-- #rust -->                |
| `crates/wasm`    | `app-core` for the browser: one-line functions, and the program behind `cargo wasm` | Contain logic <!-- #tauri -->                                        |
| `web`            | The interface, in Svelte with Effect and Tailwind                                   | Know where it runs, outside of `platform/` <!-- #web -->             |

<!-- #region web -->

## The platform

`web/src/lib/platform/` is the only code that knows where the app runs, and `platform.ts` lists what the app may use. Components use these services, and never `fetch`, `localStorage` or Tauri.

<!-- #endregion web -->
<!-- #region tauri -->

| Service         | Web (`platform/web`)      | Desktop (`platform/tauri`)         |
| --------------- | ------------------------- | ---------------------------------- |
| `Backend`       | `app-core` as WebAssembly | `app-core` through Tauri commands  |
| `KeyValueStore` | `localStorage`            | `app-storage`                      |
| `HttpClient`    | `fetch`                   | `fetch` through Rust, without CORS |
| `Notifications` | Notification API          | System notifications               |

<!-- #endregion tauri -->
<!-- #region web -->

`contract.ts` describes how a platform must behave, and `mask e2e` checks it in the real thing. To add a capability, add it to `platform.ts`, follow the type errors, and add a check to the contract.

<!-- #endregion web -->
<!-- #region tauri -->

## Adding a backend feature

1. Write the logic in `crates/core`, which has no files, processes, sockets, threads or system clock. Make invalid values impossible to create, so that only parsing can fail.
2. Expose it twice, in one line each: as a command in `crates/desktop/src/commands.rs`, registered in `ipc()` in `lib.rs`, and as a function in `crates/wasm/src/lib.rs`.
3. Run `mask bindings` to regenerate the TypeScript types. Never edit them.
4. Add the method to `platform/backend.ts`, then to `backend.ts` in `platform/tauri` and `platform/web`. Type checking fails if either disagrees with Rust.
5. Add a check to `contract.ts` if the feature uses a new kind of input or output.

`about` goes all this way. [docs/recipes.md](docs/recipes.md) shows calls that can fail, structs, progress, binary data, what only the desktop can do, where state belongs, and which crates work in browsers.

<!-- #endregion tauri -->

## Documenting a change

Before you change what the app does, choose a level. [docs/README.md](docs/README.md) compares them.

| Level       | For                                            | Documents                      |
| ----------- | ---------------------------------------------- | ------------------------------ |
| `prototype` | Finding out if an idea is good                 | proposal, tasks                |
| `feature`   | What other work will build on                  | proposal, design, specs, tasks |
| `repair`    | Bugs and maintenance. Fix first, explain later | report, tasks, retrospective   |

1. `mask change new <level> <name>` starts it. If the user did not name a level, choose the lightest that fits and say which.
2. `mask change next <name>` says what to do now. Do that and nothing beyond it, then run it again, until everything is done.
3. `mask change finish <name>` completes it, in the same pull request as the last of the work.

Typos, upgrades and refactoring that need no explanation need no documents.

`openspec/specs` says what the app does, and `docs/decisions` why it is built this way. Read what concerns your change, and point out where the user's request contradicts them. Never edit `openspec/specs` or the archive directly. Record a decision with `mask decide <domain> <title>` only if it is expensive to reverse, surprising, and had a real alternative.

`skill-library` is for people to pick from. Do not follow those skills unless asked to.

## Prove it, or else test it

When something can go wrong, use the first of these that works:

1. **Types.** Make the mistake impossible to write. Parse input once into a type that is always valid. Use enums instead of flags that can contradict each other. If steps have an order, give each state its own type. [GEN-005](docs/decisions/GEN-005-states-in-types.md) shows how.
2. **Generated or checked code**, like the types from `mask bindings`.
3. **A rule.** To forbid something, extend a tool below instead of writing it down here.
4. **A proof**, for logic that types cannot express. If there are few enough inputs, a test that tries them all is one. [GEN-006](docs/decisions/GEN-006-proofs-before-tests.md) shows when it is worth more.
5. **A property test**, for text, lists, and actions in any order.
6. **A snapshot**, for the few states that a person should look at.
7. **A unit test**, for the edge cases that are left.
8. **An end-to-end test**, for a bug that happened, or for what no other test reaches and would do damage, such as writing to files of another program.

[docs/testing.md](docs/testing.md) shows how to write the last four. Tests describe behaviour through the public interface, so that rewriting the inside does not break them. Never assert which functions were called. Delete a test once a type or rule makes its failure impossible.

| Rule                                                                 | Enforced by           | Where to change it                             |
| -------------------------------------------------------------------- | --------------------- | ---------------------------------------------- |
| Which part of the frontend may import which                          | Fallow                | `.fallowrc.jsonc` <!-- #web -->                |
| No unused files, exports or packages, copies, or overly complex code | Fallow                | `.fallowrc.jsonc` <!-- #web -->                |
| No tests that hardly check anything                                  | Fallow                | `.fallowrc.jsonc` <!-- #web -->                |
| No `fetch` or `localStorage` outside the platform                    | Linter                | `vite.config.ts` <!-- #web -->                 |
| Which crate may depend on Tauri or storage                           | cargo-deny            | `deny.toml` <!-- #tauri -->                    |
| No unused crates                                                     | cargo-shear           | `Cargo.toml` of the crate <!-- #rust -->       |
| No unchecked SQL, and no files or threads in the core                | Clippy                | `clippy.toml`, also in the core <!-- #rust --> |
| Migrations on `main` never change                                    | archgate              | `docs/decisions/DATA-001-*` <!-- #rust -->     |
| Documents of a change are complete and in order                      | OpenSpec and archgate | `docs/decisions/GEN-001-*`                     |
| Decisions are complete, and links lead somewhere                     | archgate              | `docs/decisions/GEN-002-*`                     |
| No contradicting flags, or order that only a comment explains        | archgate              | `docs/decisions/GEN-005-*`                     |
| Proofs say what they cover                                           | archgate              | `docs/decisions/GEN-006-*`                     |
| Exceptions to a rule say why                                         | archgate              | `docs/decisions/GEN-007-*`                     |

`mask check` runs all of them. `pnpm exec fallow guard <file>` shows which imports a file may have. <!-- #web -->

## Commands

`mask --help` lists the commands, and `maskfile.md` holds them. If `mask` or a tool is not found, use `mise exec -- mask check`. If `mise bootstrap` fails because a host is blocked, as in many cloud sessions, run `scripts/setup-without-mise.sh`, with `--desktop` for Tauri. For Nix, see [docs/nix.md](docs/nix.md).

`mask check` and `mask test` cover everything. Run them before calling a change done, and `mask fix` before that. While you work, the part is enough:

| Working on | Needs                     | Check             | Test                                               |
| ---------- | ------------------------- | ----------------- | -------------------------------------------------- |
| Frontend   | Node.js, and Rust if used | `mask check web`  | `mask test web` and `mask e2e web` <!-- #web -->   |
| Rust       | Rust                      | `mask check rust` | `mask test rust` <!-- #rust -->                    |
| Desktop    | Both, and Tauri           | `mask check`      | `mask test` and `mask e2e desktop` <!-- #tauri --> |
| Documents  | Node.js                   | `mask check docs` | None                                               |

- `mask dev` runs the app in a browser, at http://localhost:5173. Afterwards, look at `mask logs` and `mask slow`: they show errors, and how long each operation took. <!-- #web -->
- `mask look "/some/path"` saves screenshots. Look at them after every visual change. <!-- #web -->
- [docs/running-app.md](docs/running-app.md) shows how to see and control the running app, and to find what is slow. <!-- #web -->
- `mask cli about` runs the CLI. <!-- #rust -->
- After changing a query or a migration, run `mask sql` and commit `crates/storage/.sqlx`. Until then, a changed query does not compile. Never change a migration that is on `main`; add another one. <!-- #rust -->
- A new environment variable goes into `.env.schema`, and nowhere else. [docs/environment-variables.md](docs/environment-variables.md) shows how.
- If `FENCE_SANDBOX` is set, you are in a sandbox. [docs/sandbox.md](docs/sandbox.md) says what it blocks. Do not work around it. Say what was blocked and why you need it.

## Conventions

- Fix lint findings instead of suppressing them. If a suppression is right, use `#[expect(lint, reason = "…")]` in Rust, or a disable comment with a reason after `--` in TypeScript. For archgate, write `// archgate-ignore GEN-005/order-in-types <reason>` in the line above.
- Rust: no `unwrap`, `expect`, `panic!` or indexing outside tests. Log with `tracing`. <!-- #rust -->
- TypeScript: Effect 4, which differs from version 3. Its documentation is in `web/node_modules/effect/AGENTS.md`; follow that over memory. <!-- #web -->
- Component tests run in Chromium, so layout, canvases and editors work. Test imports come from `vite-plus/test`, or from `@effect/vitest` for `it.effect`. Vite+ documentation is in `node_modules/vite-plus/docs`. <!-- #web -->
- Style with Tailwind and the colour tokens in `web/src/app.css`, such as `bg-primary`. No shadcn-svelte components are installed. Add one only when asked: `pnpm -C web dlx shadcn-svelte add <name>`. <!-- #web -->
- To upgrade a tool, change its version in `mise.toml`, `.node-version`, `package.json`, `rust-toolchain.toml` or `maskfile.md`, wherever it is. Upgrade `typescript`, `vite-plus` and `@effect/tsgo` together, and likewise the `specta` crates.
- To add a command, make it work with pnpm or Cargo alone, then call that from `maskfile.md`. CI calls them directly, because Mask reports success for a command that was killed.
