# Looking at the running app

Tests only find what they look for. This is how to see what an app does while it runs, and what makes it slow.

## What it says and does

While the app runs through `mask dev` or `mask dev desktop`, whoever started it, these are always available:

- `mask logs` shows what it printed: errors and warnings on the page, with file and line, and everything from Rust, Vite and Cargo. The last line says if it stopped. The whole log is in `.logs/dev.log`.
- `mask slow` lists each operation with how often it ran, how often it failed, and how long it took. `mask look` adds to it, so it also works without `mask dev`.

To make something new appear there:

- Log with `Effect.logWarning` or `Effect.logError`, or `tracing::warn!` in Rust. Lower levels stay in the browser's console, or need `RUST_LOG`.
- Name an operation with `Effect.fn("name")` or `Effect.withSpan("name")`. Calls to Rust and HTTP requests already have names. An expected error, such as a blank name, also counts as failed.

Never log secrets or what people enter: agents can read the log. `mask dev` hides values of secrets in `.env.schema`, but not others.

## Screenshots

`mask look "/some/path"` saves screenshots to `web/.screenshots/`, on desktop and phone, in light and dark, and fails if the page logs an error. A name after the path is a button to click first; for several, use `pnpm look`.

Add `?mock=<name>` to switch on a scenario from `web/src/lib/mocks`, for states that are hard to reach. Only the mocked part changes; the rest keeps working. Component tests use the same scenarios.

```bash
mask look "/?mock=offline"
```

## Looking closer

These are optional. Nothing of them is installed or running until you use it:

| To                                                        | Use                                                                                      |
| --------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| See, click and type in the real desktop app, or call Rust | `mask dev desktop --inspect`, then `mask inspect "driver-session start"` <!-- #tauri --> |
| Find what makes a page slow, or uses memory, in a browser | `mask browser start`, see below                                                          |
| Get a second opinion on a Svelte component                | `mask review`, with its file                                                             |

<!-- #region tauri -->

`mask inspect` also takes `"webview-screenshot --file .logs/app.jpg"`, `"webview-dom-snapshot --type accessibility"`, `"webview-interact --action click --strategy text --selector Save"` and more, see `mask inspect help`. It cannot record calls to Rust; use `mask slow` or `RUST_LOG=tauri::ipc=trace`. Without a display, start the app with `xvfb-run -a mask dev desktop --inspect`.

<!-- #endregion tauri -->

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
- With the `sqlite` feature, the desktop app logs SQL that takes over a second. <!-- #tauri -->

To look closer:

<!-- #region tauri -->

| Question                         | How                                                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| How long does each command take? | `RUST_LOG=tauri::ipc=trace mask dev desktop`                                                                           |
| How long does a function take?   | Add `#[tracing::instrument]` and set `RUST_LOG=debug`. In browsers, it appears under Timings in the Performance panel. |
| What is slow in the CLI?         | `cargo build --profile profiling`, then `samply record target/profiling/app about`                                     |
| What is slow in the desktop app? | `pnpm --filter desktop exec tauri build --no-bundle -- --profile profiling`, then `samply record` with what it built   |

[samply](https://github.com/mstange/samply) opens the result in the Firefox Profiler.

<!-- #endregion tauri -->

To see what is slow in the frontend, record it in the browser's Performance panel during `mask dev`.
