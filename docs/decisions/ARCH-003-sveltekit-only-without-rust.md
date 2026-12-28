---
id: ARCH-003
title: SvelteKit only where there is no Rust
domain: architecture
rules: false
files: ["web/**", "scripts/eject/**"]
---

## Context

The template can become three things: a Tauri app, a Rust project or a web project. The frontend used SvelteKit in all of them, as a single-page app without a server. In a Tauri app, that raises the question of where logic belongs, in SvelteKit's server code or in Rust, although that server code can never run there.

Decided in December 2026, after building [Audio Noter](https://github.com/AJayClauGermany/audio-noter/pull/1) with the template.

## Decision

There is one backend in each project, and its shape decides which:

- **Tauri app** (the full template): Svelte shows the interface, and Rust does everything else. `web` is plain Svelte, built by Vite. The web app is the same, with the core as WebAssembly.
- **Rust** (`mask eject rust`): the core, and any interface to it. The command line and the terminal interface are included, and a native window would be another crate.
- **Web** (`mask eject web`): SvelteKit takes the place of Rust, either as a static site or, with `--server`, as a server. With `--remote`, the browser calls that server through remote functions.

## Instead of

- **SvelteKit everywhere, with a rule against server code.** It needs an explanation for each part that must not be used, and the full template used little of it: two pages and the list of files for the service worker.
- **Plain Svelte everywhere.** A web project without Rust would have no server, and would have to add its own pages and routing.
- **Remote functions as the usual way to a SvelteKit server.** Less code, and types without schemas, but SvelteKit still calls them experimental and may change them in any release. So they are a choice.

## Consequences

- The full template has no router. Most desktop apps switch between views with state. Add a router once there are addresses worth having.
- The service worker gets its list of files from `web/scripts/service-worker.ts` instead of from SvelteKit.
- `scripts/eject` holds files that only make sense in an ejected project, so only CI notices when one breaks.
- Reconsider if the full template needs many pages, or a server of its own next to Rust.

## Enforced by

- `.github/workflows/eject.yml` ejects each kind, then checks and tests it.
- `web/package.json` does not contain SvelteKit, so importing it fails.
