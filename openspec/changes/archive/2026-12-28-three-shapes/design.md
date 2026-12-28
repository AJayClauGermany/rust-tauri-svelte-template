# Design

## Approach

`web/index.html` and `web/src/main.ts` replace the pages of SvelteKit. `lib/Root.svelte` gives the app its platform, and tests use it too. `web/scripts/service-worker.ts` is a Vite plugin that builds the service worker and writes the list of files into it.

`scripts/eject/` holds files that replace those of the template: `kit` for every web project, and `static`, `server` or `remote` on top. `scripts/eject.sh` copies them and installs SvelteKit. Before, it wrote some of them from text within the script.

`scripts/docs.sh check` only says that specs are missing, unless `DOCS_COMPLETE` is `true`. The Docs workflow sets it for everything but drafts.

## Tried

On Linux, with every shape ejected into a copy.

- **Does the app work without SvelteKit?** Yes. It works offline, can be installed and fulfils the contract in Chromium. The real desktop app fulfils it too, and keeps its data.
- **Can component tests reach the SvelteKit server?** Endpoints yes, remote functions no: Vitest answers 404. So these tests call the code behind the remote function, and the end-to-end tests call the real one, during development and after building.
- **Do remote functions work with the contract?** At first not. The page called them while it was rendering, which Svelte forbids. It now waits until it is shown.
- **What is blocked in a cloud session?** The API of GitHub, not its downloads. The script installed everything in 100 seconds with two tools missing, and takes a second when nothing is.
- **Is a feature without specs an error?** Not on a draft, and still one with `DOCS_COMPLETE=true`.
- **Can `platform/` use generated types?** Yes, and importing a function from the same file still fails.

## Decisions

- [ARCH-003](../../../../docs/decisions/ARCH-003-sveltekit-only-without-rust.md) records which project has which backend.
- An endpoint by default and remote functions by choice, because SvelteKit calls them experimental.
- The server variant has no service worker. Its pages come from the server, so there is little to show offline.
- `zbus` is updated where possible. The version that Tauri's notifications need has no fix, so its advisory is ignored, with the reason.

## Risks

- **`scripts/eject` can fall behind.** Nothing checks it until it is in place. The Eject workflow does that for each shape on every change.
- **Remote functions may change.** The Eject workflow would show it, since it installs the latest version 3.
- **macOS and Windows are only compiled**, not run.

## Open questions

None
