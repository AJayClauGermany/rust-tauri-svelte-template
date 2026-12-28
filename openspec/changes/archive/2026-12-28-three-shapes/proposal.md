# Proposal

## Why

[Audio Noter](https://github.com/AJayClauGermany/audio-noter/pull/1) is the first real app made from this template. It wrote down what helped and what got in the way. It also showed that the template does not say which backend a project has: Rust, SvelteKit or both.

## What Changes

- **BREAKING** for projects that follow the template: `web` is plain Svelte. SvelteKit only appears where there is no Rust.
- `mask eject web` makes a static site, with `--server` a SvelteKit server, and with `--remote` one that is called through remote functions.
- Component tests run in Chromium instead of jsdom, so layout, canvases and editors work.
- `scripts/setup-without-mise.sh` sets up computers where `mise bootstrap` is blocked, such as cloud sessions.
- A feature may lack its specs while its pull request is a draft.
- CI compiles the desktop app for macOS and Windows.
- `docs/recipes.md` shows what the example does not: structs, calls that cannot fail, progress, binary data, crates that only the desktop can use, and where state belongs.
- Types of commands that only the desktop has can be used in `platform/`, instead of writing them by hand.

## Left out

- A larger example, and a command that removes it. An app without any feature does not pass the checks for unused code, so there is nothing to remove it to. The recipes link to working code instead.
- Calling `localhost` from a released desktop app. It stays forbidden until a project allows an address, and the recipes say how.
- Remote functions in the full template. They need a SvelteKit server, and Tauri has none.
- A test microphone and tests under load. They only matter to apps that record.

## Question

Can the full template do without SvelteKit and still work offline, be installed and run in Tauri, while an ejected web project gets all of SvelteKit?

## Capabilities

None. The app behaves as before for the people who use it.
