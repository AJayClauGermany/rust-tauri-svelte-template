---
id: GEN-004
title: Agents run in a sandbox, and one schema describes the environment
domain: general
rules: false
files: ["fence.jsonc", ".env.schema", "scripts/agent.sh", "scripts/env.sh"]
---

## Context

People use different agents with this template, on macOS and Linux. Each agent has its own sandbox or none, and its own settings. Secrets in the shell reach all of them. Rust and TypeScript also need to agree on which environment variables exist.

## Decision

`mask agent` runs every agent in [fence](https://fencesandbox.com), with the limits in `fence.jsonc`. `.env.schema` describes the environment variables for [varlock](https://varlock.dev), which checks them, generates types for both languages and keeps secrets out of the sandbox.

Each has one job: fence limits files and websites, and varlock knows the variables and secrets. fence's list of forbidden commands is not a limit, because it hardly applies to what an agent runs itself. What must not happen is prevented by hiding the login it needs.

Whatever varlock reads can also run commands. So nothing it reads outside of the sandbox may be writable inside, and `scripts/env.sh` and `scripts/agent.sh` are the only places that call it.

## Instead of

- **[nono](https://nono.sh).** It injects secrets itself. On Linux it uses Landlock, which needs no packages but cannot protect one file in a writable folder, such as `.env.schema`.
- **[srt](https://github.com/anthropic-experimental/sandbox-runtime).** It works with any agent, not only Claude Code, and blocks the same things. It has no templates for agents, and does not find a configuration in the repository by itself.
- **[cplt](https://github.com/navikt/cplt).** It does not support Codex, and injects only a token for GitHub.
- **[fnox](https://fnox.jdx.dev) or [SecretSpec](https://secretspec.dev).** They are good at fetching secrets, but do less for types across both languages. varlock has plugins for common password managers and clouds.

## Consequences

- One file limits every agent, and adding a website is one line.
- Linux needs `bubblewrap` and `socat`, and some systems have to allow private networks first.
- Agents cannot edit `maskfile.md` or `mise.toml`, because those start the sandbox.
- Reconsider when Landlock can protect single files, or when fence is no longer maintained.

## Enforced by

- `scripts/agent-check.sh` tries what must be blocked. `mask sandbox` and the Setup workflow run it.
- `scripts/env.sh` fails if the generated types are out of date. `mask check` runs it.
