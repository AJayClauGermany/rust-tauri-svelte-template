---
id: ARCH-003
title: SvelteKit only where there is no Rust
domain: architecture
rules: false
files: ["web/**"]
---

## Context

The frontend used SvelteKit, as a single-page app without a server. In a Tauri app, that raises the question of where logic belongs, in SvelteKit's server code or in Rust, although that server code can never run there.

<!-- #region template -->

The template can become other things, such as a Rust project or a web project, and each needs an answer.

<!-- #endregion template -->

Decided in December 2026, after building [Audio Noter](https://github.com/AJayClauGermany/audio-noter/pull/1) with the template.

## Decision

Svelte shows the interface, and Rust does everything else. `web` is plain Svelte, built by Vite. In browsers it is the same, with the core as WebAssembly.

<!-- #region template -->

There is one backend in each project, and its shape decides which:

- **Tauri app** (the full template, or `mask eject desktop`): Rust, as above.
- **Rust** (`mask eject rust`): the core, and any interface to it. The command line and the terminal interface are included, and a native window would be another crate.
- **Web** (`mask eject web`): SvelteKit takes the place of Rust, either as a static site or, with `--server`, as a server. With `--remote`, the browser calls that server through remote functions.

<!-- #endregion template -->

## Instead of

- **SvelteKit everywhere, with a rule against server code.** It needs an explanation for each part that must not be used, and the app used little of it: two pages and the list of files for the service worker.
- **Plain Svelte everywhere.** A web project without Rust would have no server, and would have to add its own pages and routing. <!-- #template -->
- **Remote functions as the usual way to a SvelteKit server.** Less code, and types without schemas, but SvelteKit still calls them experimental and may change them in any release. So they are a choice. <!-- #template -->

## Consequences

- There is no router. Most desktop apps switch between views with state. Add a router once there are addresses worth having.
- The service worker gets its list of files from `web/scripts/service-worker.ts` instead of from SvelteKit. <!-- #installable -->
- `scripts/eject` holds files that only make sense in an ejected project, so only CI notices when one breaks. <!-- #template -->
- Reconsider if the app needs many pages, or a server of its own next to Rust.

## Enforced by

- `.github/workflows/template.yml` ejects each kind, then checks and tests it. <!-- #template -->
- `web/package.json` does not contain SvelteKit, so importing it fails.
