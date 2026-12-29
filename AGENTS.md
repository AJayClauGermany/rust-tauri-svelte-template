# Working in this repository

Rust core, Tauri desktop shell and Svelte frontend. The frontend runs unchanged as a desktop app and as an installable web app. Both use the same Rust core: through Tauri on the desktop, and as WebAssembly in the browser.

Svelte shows the interface, and Rust does everything else. There is no SvelteKit here, and so no server code in TypeScript. `mask eject` can still reduce the template to Rust, or to a web project where SvelteKit takes the place of Rust. [ARCH-003](docs/decisions/ARCH-003-sveltekit-only-without-rust.md) says why.

## Where code goes

| Path             | Contains                                                                                                      | Must not                                                            |
| ---------------- | ------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------- |
| `crates/core`    | All application logic, with tests                                                                             | Depend on Tauri, the CLI or the frontend, or use what browsers lack |
| `crates/cli`     | Argument parsing and output, plus a terminal interface with the `tui` feature. Quickest way to run core logic | Contain logic                                                       |
| `crates/storage` | Key-value storage: a JSON file, or SQLite with the `sqlite` feature                                           | Depend on Tauri                                                     |
| `crates/desktop` | Tauri setup and one-line commands                                                                             | Contain logic                                                       |
| `crates/env`     | Environment variables as a Rust type, generated from `.env.schema`                                            | Be edited by hand, or used by the core                              |
| `crates/wasm`    | `app-core` for the browser: one-line functions, and the program behind `cargo wasm`                           | Contain logic                                                       |
| `web`            | Plain Svelte single-page app, using Effect and Tailwind                                                       | Import `@tauri-apps/*` outside `platform/`                          |

## The platform

`web/src/lib/platform/` is the only code that knows where the app runs. `platform.ts` lists what the app may use:

| Service         | Web (`platform/web`)      | Desktop (`platform/tauri`)         |
| --------------- | ------------------------- | ---------------------------------- |
| `Backend`       | `app-core` as WebAssembly | `app-core` through Tauri commands  |
| `KeyValueStore` | `localStorage`            | `app-storage`                      |
| `HttpClient`    | `fetch`                   | `fetch` through Rust, without CORS |
| `Notifications` | Notification API          | System notifications               |

Everything else, including components, uses these services. Never check for Tauri.

`contract.ts` describes how every platform must behave. The same checks run in a browser (`mask e2e web`) and in the real desktop app (`mask e2e desktop`). To add a capability, add it to `platform.ts`, implement it twice (type errors show where) and add a check to the contract.

## Adding a backend feature

1. Write the logic in `crates/core`. Make invalid values impossible to create, like `Name` in `greeting.rs`, so that only parsing can fail. Types that reach the frontend copy the derives of `Greeting`. Error enums also derive `thiserror::Error` and use `#[serde(tag = "_tag")]`, which makes them Effect errors in TypeScript.
2. Expose it twice, in one line each: as a command in `crates/desktop/src/commands.rs`, registered in `ipc()` in `lib.rs`, and as a function in `crates/wasm/src/lib.rs`.
3. Run `mask bindings` to regenerate the TypeScript types. Never edit them.
4. Add the method to `platform/backend.ts`, then to `backend.ts` in `platform/tauri` and `platform/web`. Type checking fails if either disagrees with Rust. On the desktop, call `toWellFormed()` on text, because Rust rejects half an emoji.
5. Add a check to `contract.ts` if the feature uses a new kind of input or output.

[docs/recipes.md](docs/recipes.md) shows what the example does not: structs, calls that cannot fail, progress, binary data, crates that only the desktop can use, and where state belongs.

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

While a pull request is a draft, a feature may lack its specs. CI demands them once it is ready.

Typos, upgrades and refactoring that need no explanation need no documents.

`openspec/specs` says what the app does, and `docs/decisions` why it is built this way. Read what concerns your change, and point out where the user's request contradicts them. Never edit `openspec/specs` or the archive directly. Record a decision with `mask decide <domain> <title>` only if it is expensive to reverse, surprising, and had a real alternative.

`skill-library` is for people to pick from. Do not follow those skills unless asked to.

## Prove it, or else test it

When something can go wrong, use the first of these that works:

1. **Types.** Make the mistake impossible to write. Parse input once into a type that is always valid, like `Name`. Use enums instead of flags that can contradict each other. A new enum variant does not compile until every `match` handles it. If steps have an order, give each state its own type, with only the methods it allows. [GEN-005](docs/decisions/GEN-005-states-in-types.md) shows how, in Rust and TypeScript.
2. **Generated or checked code.** TypeScript types come from Rust, and `sqlx::query!` checks SQL against the migrations.
3. **A rule.** To forbid something, extend a tool below instead of writing it down here.
4. **A proof**, for logic that types cannot express. If there are few enough inputs, a test that tries them all is one. For calculations in Rust, Kani covers every input, with `mask prove`. Say which inputs it covers. [GEN-006](docs/decisions/GEN-006-proofs-before-tests.md) shows when it is worth it.
5. **A property test**, for what must always hold, but has too many inputs to try or prove: text, lists, and actions in any order. It tries random inputs, and shows the one that failed. Use `it.prop` from `@effect/vitest`, or `proptest` in Rust. `Greeter.test.ts` and the contract in `crates/storage` are examples.
6. **A snapshot**, for the few states that a person should look at, such as each scenario in `web/src/lib/mocks`. Components use `toMatchAriaInlineSnapshot`, which shows what a screen reader finds instead of classes. Rust uses `insta`.
7. **A unit test**, for the edge cases that are left.
8. **An integration or end-to-end test, only for a bug that happened.** Reproduce the bug first and see the test fail. Say in a comment what went wrong. Do not add one for a new feature: the contract already covers the way to Rust.

Tests describe behaviour through the public interface, so that rewriting the inside does not break them. Never assert which functions were called. Delete a test once a type or rule makes its failure impossible.

Random inputs only find what they are likely to reach. Break the code on purpose and see the property fail, several times. If it does not, make inputs that collide more often, such as few different keys, or longer lists of actions. A failing test prints how to repeat it: a `Replay` value in TypeScript, for `arbitrary: { replay }`, and a file in `proptest-regressions` in Rust, which you commit.

After an intended change, update component snapshots with `pnpm --filter web test -u`, and review the difference like code. A snapshot that nobody reads proves nothing.

| Rule                                                                 | Enforced by                 | Where to change it              |
| -------------------------------------------------------------------- | --------------------------- | ------------------------------- |
| Which part of the frontend may import which                          | Fallow                      | `.fallowrc.jsonc`               |
| No unused files, exports or packages, copies, or overly complex code | Fallow                      | `.fallowrc.jsonc`               |
| No tests that hardly check anything                                  | Fallow (`low-signal-tests`) | `.fallowrc.jsonc`               |
| No `fetch`, `localStorage` or `@tauri-apps/*` outside the platform   | Linter                      | `vite.config.ts`                |
| Which crate may depend on Tauri or storage                           | cargo-deny                  | `deny.toml`                     |
| No unused crates                                                     | cargo-shear                 | `Cargo.toml` of the crate       |
| Documents of a change are complete and in order                      | OpenSpec and archgate       | `docs/decisions/GEN-001-*`      |
| Decisions are complete, and what enforces them exists                | archgate                    | `docs/decisions/GEN-002-*`      |
| No contradicting flags, or order that only a comment explains        | archgate                    | `docs/decisions/GEN-005-*`      |
| Proofs say what they cover                                           | archgate                    | `docs/decisions/GEN-006-*`      |
| Exceptions to a rule say why                                         | archgate                    | `docs/decisions/GEN-007-*`      |
| Migrations on `main` never change                                    | archgate                    | `docs/decisions/DATA-001-*`     |
| No unchecked SQL, and no files or threads in the core                | Clippy                      | `clippy.toml`, also in the core |

`mask check` runs all of them. `pnpm exec fallow guard <file>` shows which boundaries apply to a file before you edit it.

To see whether tests would notice a mistake, `mask mutants` makes small mistakes on purpose and lists the ones that no test caught. Run it after larger changes to the core, not every time.

## Changing SQL

Never change a migration that is on `main`; add another one. Use `sqlx::query!` and its relatives. After changing a query or a migration, run `mask sql` and commit `crates/storage/.sqlx`. Until then, a changed query does not compile.

## Environment variables

`.env.schema` lists every variable, with its type, and is the only place to add one. Never write a value of a secret there, or anywhere else in the repository.

1. Add it to `.env.schema` with a comment that says what it is for. It is a required secret unless marked `@public` or `@optional`. Give it a [type](https://varlock.dev/reference/data-types/), such as `@type=url` or `@type=enum(a, b)`.
2. Run `mask bindings` to generate `crates/env` for Rust and `platform/env.ts` for TypeScript, where secrets are `Redacted`. `mask check` fails if that was forgotten.
3. People put their values in `.env.local`. `mask env` says which are missing or wrong. `mask dev`, `mask cli` and `mask tui` check first, then pass the values on.

- Rust gets an enum as a `String`. Parse it into a Rust enum where it enters, like `Name`.
- The desktop and web app that people install have no environment variables, and cannot keep a secret. The browser only sees variables whose names start with `VITE_`, as they were when it was built.
- An agent can use a secret without seeing it if the schema says where it belongs, such as `@proxy(domain="api.example.com")`. The agent gets a placeholder, and varlock replaces it on the way to that domain. Every required value must be set for this. It has no effect for domains that `fence.jsonc` or its template already allow, such as `api.github.com`.

## In the sandbox

`mask agent claude` runs an agent with the limits in `fence.jsonc`. It works the same with `codex`, `opencode`, `pi` and any other command. If `FENCE_SANDBOX` is set, you are in it:

- Only some websites are reachable. Where to start reading: `/llms.txt` at svelte.dev, tauri.app, viteplus.dev, shadcn-svelte.com, mise.jdx.dev and varlock.dev, and `https://docs.rs/<crate>`. If you need another, ask the user to add it to `fence.jsonc`.
- These cannot be changed: `fence.jsonc`, `.env*`, `maskfile.md`, `mise.toml`, `shell.nix`, `nix/`, `scripts/agent.sh`, `scripts/env.sh` and Git's configuration and hooks. Show the user the change you want instead.
- There are no logins for Git, `gh` and npm. Commit, and leave pushing, publishing and changes on GitHub to the user.
- Values of secrets are hidden. Read `.env.schema`, and ask the user to run `mask env`.

Do not work around a limit. Say what was blocked and why you need it.

## Seeing what the running app does

Tests only find what they look for. While the app runs through `mask dev` or `mask dev desktop`, whoever started it, these are always available:

- `mask logs` shows what it printed: errors and warnings on the page, with file and line, and everything from Rust, Vite and Cargo. The last line says if it stopped. The whole log is in `.logs/dev.log`.
- `mask slow` lists each operation with how often it ran, how often it failed, and how long it took. `mask look` adds to it, so it also works without `mask dev`.

Look at both after trying a change. To make something new appear there:

- Log with `Effect.logWarning` or `Effect.logError`, or `tracing::warn!` in Rust. Lower levels stay in the browser's console, or need `RUST_LOG`.
- Name an operation with `Effect.fn("name")` or `Effect.withSpan("name")`. Calls to Rust and HTTP requests already have names. An expected error, such as a blank name, also counts as failed.

Never log secrets or what people enter: agents can read the log. `mask dev` hides values of secrets in `.env.schema`, but not others.

These are optional. Nothing of them is installed or running until you use it:

| To                                                        | Use                                                                      |
| --------------------------------------------------------- | ------------------------------------------------------------------------ |
| See, click and type in the real desktop app, or call Rust | `mask dev desktop --inspect`, then `mask inspect "driver-session start"` |
| Find what makes a page slow, or uses memory, in a browser | `mask browser start`, see below                                          |
| Get a second opinion on a Svelte component                | `mask review web/src/lib/greeting/Greeter.svelte`                        |

`mask inspect` also takes `"webview-screenshot --file .logs/app.jpg"`, `"webview-dom-snapshot --type accessibility"`, `"webview-interact --action click --strategy text --selector Greet"` and more, see `mask inspect help`. It cannot record calls to Rust; use `mask slow` or `RUST_LOG=tauri::ipc=trace`. Without a display, start the app with `xvfb-run -a mask dev desktop --inspect`.

To find out what a page spends its time on while it loads, during `mask dev`:

```bash
mask browser start
```

```bash
mask browser "new_page http://localhost:5173/"
```

```bash
mask browser "performance_start_trace 2 --reload --autoStop"
```

The number is the one that `new_page` shows. End with `mask browser stop`. Development builds load more slowly than released ones, so compare before and after a change instead of judging the number.

## Finding what is slow

Measure before optimising, and never assert durations in tests. Start with `mask slow`, and work on what has the highest total. These also run by themselves during development:

- `mask logs`, the browser's console and `mask look` warn about clicks and key presses that take over 200 ms, and say where the time went.
- With the `sqlite` feature, the desktop app logs SQL that takes over a second.

To look closer:

| Question                         | How                                                                                                                            |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| How long does each command take? | `RUST_LOG=tauri::ipc=trace mask dev desktop`                                                                                   |
| How long does a function take?   | Add `#[tracing::instrument]` and set `RUST_LOG=debug`. In browsers, it appears under Timings in the Performance panel.         |
| What is slow in the frontend?    | Record it in the browser's Performance panel, during `mask dev`                                                                |
| What is slow in the CLI?         | `cargo build --profile profiling`, then `samply record target/profiling/app greet Ada`                                         |
| What is slow in the desktop app? | `pnpm --filter desktop exec tauri build --no-bundle -- --profile profiling`, then `samply record target/profiling/app-desktop` |

[samply](https://github.com/mstange/samply) opens the result in the Firefox Profiler.

## What browsers cannot do

`crates/core` has no files, processes, sockets, threads or system clock. Three checks enforce this:

- `cargo lint` rejects those parts of the standard library, listed in `crates/core/clippy.toml`. A plain build does not: they compile for browsers and fail when called.
- `cargo wasm` fails for crates that do not support browsers. A crate that compiles but fails when called is not caught, so call new ones from `contract.ts`.
- TypeScript fails if a platform lacks something the frontend uses.

For something only the desktop can do, write a crate like `crates/storage`, expose it as a command, and add a service to `platform.ts`. [docs/recipes.md](docs/recipes.md#what-only-the-desktop-can-do) lists every file to touch. The web needs its own version, such as `localStorage`, or a typed error that the frontend has to handle.

## Choosing crates

Prefer the recommendations of [blessed.rs](https://blessed.rs/crates). These were called successfully in WebAssembly and suit `crates/core`: `argon2`, `futures`, `indexmap`, `itertools`, `jiff`, `rand`, `regex`, `rust_decimal`, `sha2`, `uuid` and, for measuring time, `web-time`. Some need a feature for browsers. Enable it in `crates/wasm`, not in the core: `js` for `jiff` and `uuid`, `wasm_js` for the version of `getrandom` that `rand` uses.

## Commands

`mise.toml` pins the tools and `mise bootstrap` installs them. `maskfile.md` holds the commands, which work the same for the frontend and for Rust. `mask --help` lists them. If a tool or `mask` is not found, mise is not active in that shell: use `mise exec -- mask check`. If `mise bootstrap` fails because a host is blocked, as in many cloud sessions, run `scripts/setup-without-mise.sh`, with `--desktop` for Tauri. It is also what to call from the setup script of a cloud environment.

`shell.nix` has the same tools for people who use Nix, see [docs/nix.md](docs/nix.md). It reads `mise.toml` and the other files with versions by itself, so nothing has to be changed twice.

You only need the tools for the part you work on.

| Working on | Needs                       | Check             | Test                               |
| ---------- | --------------------------- | ----------------- | ---------------------------------- |
| Frontend   | Node.js and Rust, not Tauri | `mask check web`  | `mask test web` and `mask e2e web` |
| Rust       | Rust                        | `mask check rust` | `mask test rust`                   |
| Documents  | Node.js                     | `mask check docs` | None                               |
| Desktop    | Both, and Tauri             | `mask check`      | `mask test` and `mask e2e desktop` |

- `mask check` and `mask test` cover all three. `mask fix` formats and auto-fixes. Run them before calling a change done.
- `mask dev` serves the frontend at http://localhost:5173 and rebuilds the Rust core when it changes. Tests and builds also build it first. `mask dev desktop` runs the desktop app; add `--sqlite` for SQLite.
- `mask agent "claude --resume"` runs an agent in the sandbox. `mask sandbox` checks that the sandbox works.
- `mask cli "greet Ada"` runs the CLI. `mask tui` opens the terminal interface.
- `mask e2e desktop` works on Linux with `webkitgtk-webdriver` installed (`webkit2gtk-driver` before Ubuntu 26.04) and skips itself elsewhere. Without a display, it uses `xvfb-run`. `WEBKIT_DRIVER` says where the driver is, if not in `/usr/bin`.

To add a command, make it work with pnpm or Cargo alone, then call that from `maskfile.md`. Mask only finds the file from the root of the repository, and takes a fixed number of arguments, so call pnpm or Cargo directly to pass others. CI also calls them directly, because Mask reports success for a command that was killed, for example because memory ran out. Only the Setup and Eject workflows use Mask, to prove that it works. If one half of the template does not need the command, also say so in `scripts/eject.sh`. What SvelteKit needs after `mask eject web` is in `scripts/eject/`.

To upgrade a tool, change its version in `mise.toml`, or in `.node-version`, `package.json` or `rust-toolchain.toml`. `mask sql`, `mask mutants` and `mask prove` pin theirs in `maskfile.md`, since few people need them. The version of Kani is also in `.github/workflows/rust.yml`.

## Seeing the frontend

`mask look "/some/path"` saves screenshots to `web/.screenshots/`, on desktop and phone, in light and dark, and fails if the page logs an error. Look at them after every visual change. A name after the path is a button to click first; for several, use `pnpm look`.

Add `?mock=<name>` to switch on a scenario from `web/src/lib/mocks`, for states that are hard to reach. Only the mocked part changes; the rest keeps working. Component tests use the same scenarios.

```bash
mask look "/?mock=greet-fails" Greet
```

## The terminal interface

`crates/cli/src/tui.rs` uses Ratatui. `App` holds the state, `handle` changes it for each key press and `draw` shows it. The tests press keys and compare the whole screen with the text files in `crates/cli/src/snapshots`, so read those to see the design. After an intended change, update them and review the difference:

```bash
INSTA_UPDATE=always cargo nextest run -p app-cli --all-features
```

It is off by default. To always include it, add `default = ["tui"]` to the features in `crates/cli/Cargo.toml`. To remove it, delete `tui.rs`, the snapshots and everything marked `feature = "tui"`.

## Conventions

- Fix lint findings instead of suppressing them. If a suppression is right, use `#[expect(lint, reason = "…")]` in Rust, or a disable comment with a reason after `--` in TypeScript. For archgate, write `// archgate-ignore GEN-005/order-in-types <reason>` in the line above.
- Rust: no `unwrap`, `expect`, `panic!` or indexing outside tests. Log with `tracing`.
- TypeScript: Effect 4, which differs from version 3. Its documentation is in `web/node_modules/effect/AGENTS.md`; follow that over memory.
- Component tests run in Chromium, so layout, canvases and editors work. `web/src/lib/testing/setup.ts` runs before them.
- Test imports come from `vite-plus/test`, or from `@effect/vitest` for `it.effect`. Vite+ documentation is in `node_modules/vite-plus/docs`.
- Style with Tailwind and the colour tokens in `web/src/app.css`, such as `bg-primary`. No shadcn-svelte components are installed. Add one only when asked: `pnpm -C web dlx shadcn-svelte add <name>`.
- Upgrade `typescript`, `vite-plus` and `@effect/tsgo` together; each `@effect/tsgo` release supports specific versions. Likewise the `specta` crates.
