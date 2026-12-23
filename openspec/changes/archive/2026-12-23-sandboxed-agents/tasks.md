# Tasks

## 1. One schema for environment variables

- [x] 1.1 Add `.env.schema`, `scripts/env.sh` and `mask env`. A missing value is reported by name and stops `mask cli`.
- [x] 1.2 Generate types for Rust and TypeScript. `mask check` fails when they are out of date.

## 2. The sandbox

- [x] 2.1 Add `fence.jsonc`, `scripts/agent.sh` and `mask agent`. Codex, Claude Code, OpenCode and Pi start.
- [x] 2.2 Add `mask sandbox`. It passes inside, fails outside, and runs in the Setup workflow.
- [x] 2.3 Inject secrets marked `@proxy`. A website that wants the real one accepts the request.

## 3. The rest of the template

- [x] 3.1 Keep both in each half after `mask eject`. The generated types are up to date there too.
- [x] 3.2 Explain it in README.md and AGENTS.md, and record the decision.
