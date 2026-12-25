# Proposal

## Why

Checks and tests find what they look for. What goes wrong or takes long while someone uses the app stays in the browser's console or in the terminal of whoever started it, where an agent cannot see it.

## What Changes

- `mask logs` shows what the running app printed, with the errors and warnings of the page, in the browser and in the desktop app.
- `mask slow` lists each operation with how often it ran, how often it failed and how long it took.
- `mask dev desktop --inspect` and `mask inspect` let an agent see and control the real desktop app. Optional.
- `mask browser` finds what makes a page slow, with Chrome's DevTools. Optional.
- `mask review` comments on a Svelte component. Optional.

## Left out

- Reports from apps that people installed. This is only for development.
- OpenTelemetry. It pays off once there is a server to follow requests to, and Effect can already export to it.
- CrabNebula DevTools, which is made for people to look at, and `tauri-plugin-log`, which does what `tracing` already does here.
- `tokio-console`, `dhat` and `criterion`. They answer questions that a new project does not have yet.

## Question

Can an agent see what happens in an app that someone else started, without seeing secrets, and without everyone having to install more?

## Capabilities

None. The app behaves as before for the people who use it.
