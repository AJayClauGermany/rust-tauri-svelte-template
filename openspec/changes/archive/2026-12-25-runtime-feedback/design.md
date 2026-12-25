# Design

## Approach

`web/scripts/log.ts` runs the command of `mask dev` and copies what it prints to `.logs/dev.log`, without colours. Vite passes errors and warnings of the page on to its terminal, so they end up there too.

`web/src/lib/dev/feedback.ts` replaces Effect's tracer and logger during development. Every span that ends is sent to the development server, which `web/scripts/timings.ts` extends to write it to `.logs/timings.jsonl`. `call` in `platform/command.ts` gives each call to Rust a span. It is the same code in the browser and on the desktop, and a release does not contain it.

The optional tools run with `pnpm dlx`, in a version that `maskfile.md` or `web/scripts/browser.ts` pins. Only the desktop app needs code of its own for one of them, behind the `inspect` feature.

## Tried

A page that logs, throws and fails to store something ran in Chromium and in the desktop app on Linux.

- **Does the page's output reach the terminal?** Only if Vite notices that an agent started it. For a person, nothing arrived. With `forwardConsole`, errors came with file and line, also from the desktop app.
- **Do Effect's warnings?** No. It prints them with `console.log`, which Vite does not pass on, so a failure to store something was invisible. With levels, it appeared.
- **Do secrets reach the log?** varlock hides them only if its output is not a terminal. So the log is written outside of varlock, and an invented secret was hidden in it. The other way round, it would not have been.
- **Do timings contain private data?** Only names, and the host for HTTP requests. A token in an address did not appear.
- **Can an agent use the desktop app?** Yes. With `mask inspect`, it clicked a button, took a screenshot, read the console and called a command. Recording calls to Rust did not work, because it needs `withGlobalTauri`. Timings cover that.
- **Is that safe?** By default, the plugin listens on every network, without a password. Now it only listens on this computer, and a release with it does not compile.
- **Does Chrome's DevTools need MCP?** No, it has commands. By default, it sends how it is used, and the addresses of pages, to Google. `mask browser` turns both off.
- **Does the review find more than the checks?** In a component written badly on purpose, it found an `$effect` that should be `$derived`, and an `{#each}` without a key. `svelte-check` found neither.

## Decisions

- Files instead of a server to ask. On Linux, the sandbox of an agent has its own network, so it cannot reach an app that runs outside, but it can read the repository.
- One log for everything instead of one for each part, because the order matters when looking for a cause.
- `pnpm dev` writes nothing down, which is how to turn it off.
- Commands instead of MCP servers. They work with every agent, and need no configuration.
- No decision is recorded in `docs/decisions`, because each part can be removed by itself.

## Risks

- **Someone logs private data.** varlock only knows the secrets in `.env.schema`. AGENTS.md says so.
- **macOS, Windows and the sandbox are untested.** The first two should show up as soon as someone runs `mask dev`.
- **`tauri-plugin-mcp-bridge` is young**, and adds 37 crates to `Cargo.lock`. They are only compiled with the feature, or by checks that use all features.

## Open questions

None
