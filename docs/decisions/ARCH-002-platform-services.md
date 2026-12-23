---
id: ARCH-002
title: The frontend reaches its platform only through services
domain: architecture
rules: false
files: ["web/src/**"]
---

## Context

One frontend runs as a desktop app and as a web app, which store data, send requests and notify in different ways. Checks for the platform that are spread through components are easy to forget, and are only noticed on the platform that nobody tried.

Recorded in December 2026, from AGENTS.md and the history of the repository.

## Decision

`web/src/lib/platform/platform.ts` lists what the app may use, and each platform implements all of it. Everything else uses these services and never asks where it runs.

`web/src/lib/platform/contract.ts` describes how every platform must behave, and runs against the real thing on each.

## Instead of

Unknown. The alternatives were not written down at the time.

## Consequences

- Type checking fails when a platform lacks something that the app uses.
- Components are tested without a platform.
- Every capability is written twice, even if only one platform needs it at first.

## Enforced by

- `.fallowrc.jsonc` limits which part of the frontend may import which.
- `vite.config.ts` forbids `fetch`, `localStorage` and `@tauri-apps/*` elsewhere.
- `web/src/lib/platform/contract.ts` finds differences in behaviour.
