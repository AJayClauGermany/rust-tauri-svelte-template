# Changelog

What changed in the template, for projects that were made from it. A project does not get these changes by itself: take over what it needs, from the files that are named. Its `README.md` says from which day its template is. Projects from before this file have no such line, but their first commit has a date.

## 2027-01-01

**Fixed**

- **Chromium crashed in the sandbox on macOS,** so agents could not use `mask look` or test components. Take over `macos` in `fence.jsonc`, `launchOptions` in `web/playwright.config.ts`, and `[tasks.bootstrap]` in `mise.toml`. Then run `mise bootstrap` outside of the sandbox, which installs the browser that works there. [Browsers on macOS](https://github.com/AJayClauGermany/rust-tauri-svelte-template/blob/main/docs/sandbox.md#browsers-on-macos) says what still needs the full browser.
- **`mask check docs` failed without a message in the sandbox on macOS,** and could pass without running a single rule if something was piped into it. Take over `run_archgate` and its two uses in `scripts/docs.sh`.
- **`cargo deny check` failed in the sandbox,** because it could not write to `~/.cargo`. Take over `db-path` in `deny.toml`, and the line with `mkdir` in `scripts/agent.sh`.
- **The Setup workflow also tries this in the sandbox,** on Linux and macOS. Take over `.github/workflows/setup.yml`.

## 2026-12-29

**Fixed**

- **Links in finished changes were broken.** `mask change finish` moves a change one folder deeper, and `mask check` did not look at links. Take over `scripts/docs.sh`, and both files of `docs/decisions/GEN-002-*`. The check may then find links that broke long ago.
- **Apps for macOS did not open on Apple silicon.** Those Macs refuse unsigned apps. Add `"macOS": { "signingIdentity": "-" }` to `bundle` in `crates/desktop/tauri.conf.json`. People still have to allow the app once, until you sign it with a certificate.
- **Every app was installed as `app-desktop`,** so two of them could not be installed on the same Linux computer. Add `"mainBinaryName": "my-notes"` below `productName` in `crates/desktop/tauri.conf.json`. Also say in `bundle.shortDescription` what the app does, or menus show "Tauri shell around app-core."
- **A form stayed blocked after a crash.** If Rust panicked, the button to greet someone never worked again. If a component of yours waits for Rust like `Greeter.svelte` did, add `Effect.catchDefect`, as in step 5 of [the recipe](https://github.com/AJayClauGermany/rust-tauri-svelte-template/blob/main/docs/recipes.md#calls-to-rust).
- **Half an emoji crashed the desktop app.** Call `toWellFormed()` on text before it goes to Rust, as in `backend.ts` and `storage.ts` in `web/src/lib/platform/tauri`. If the text is inside a struct or an enum, browsers crash too, so also do it in `web/src/lib/platform/web`. [The recipe](https://github.com/AJayClauGermany/rust-tauri-svelte-template/blob/main/docs/recipes.md#structs-lists-and-enums) shows how.
- **The tests of the desktop app failed with WebKitGTK 2.54 and later.** Take over `crates/desktop/e2e/driver.ts`.

**New**

- **Builds for Linux and macOS** in every pull request, to download and try. Take over `.github/workflows/builds.yml`.
- **`mask icons` also draws the icons of the web app.** Take over `web/scripts/icons.ts` and the scripts called `icons` in the three `package.json`. The icon is `web/static/icons/icon.svg`, so delete `crates/desktop/icon.svg`.
- **A shorter `AGENTS.md`,** with details in `docs/testing.md`, `docs/running-app.md`, `docs/environment-variables.md` and `docs/sandbox.md`. Also, a test from end to end is now right for what no other test reaches, such as writing to files of another program.
- **The Setup workflow only runs when the setup changes.** Take over `.github/workflows/setup.yml`.
- **Nix instead of mise**, if you want. Take over `shell.nix`, `nix/` and `docs/nix.md`.

**Left over from the template**

Projects from before `mask init` may still have these. Delete them once the project has the shape it should have: `scripts/eject.sh`, `scripts/eject/`, `.github/workflows/eject.yml`, the command `eject` in `maskfile.md`, the changes in `openspec/changes/archive` from before the first commit of the project, and `ARCH-003` if it talks about ejecting.

## 2026-12-28

- **BREAKING: `web` is plain Svelte.** SvelteKit is only used where there is no Rust. [ARCH-003](https://github.com/AJayClauGermany/rust-tauri-svelte-template/blob/main/docs/decisions/ARCH-003-sveltekit-only-without-rust.md) says why. A project that already uses SvelteKit can stay as it is.
- **Component tests run in Chromium** instead of jsdom, so layout and canvases work. Take over `test` in `web/vite.config.ts`, and `web/src/lib/testing/setup.ts`.
- **`scripts/setup-without-mise.sh`** sets up computers where `mise bootstrap` is blocked, such as cloud sessions.
