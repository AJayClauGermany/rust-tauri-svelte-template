---
id: GEN-007
title: Exceptions to a rule say why
domain: general
rules: true
files:
  - "**/*.ts"
  - "**/*.tsx"
  - "**/*.js"
  - "**/*.svelte"
  - "**/*.css"
  - "**/*.sh"
  - "**/deny.toml"
---

## Context

This repository relies on tools instead of advice, and every tool can be told to be quiet. An exception without a reason looks the same whether it was thought through or only silenced an error. Nobody dares to remove it, and agents copy it.

## Decision

Whoever switches off a rule says why, on the same line or in a comment directly above:

```ts
// oxlint-disable-next-line no-await-in-loop -- polling
```

This holds for every tool and language. Fix the finding instead if you can.

## Instead of

- **No exceptions.** Tools are wrong at times, and people then write worse code to please them.
- **A list of known exceptions in one file.** It is far from the code, and stays when the code is gone.
- **Leaving it to each tool.** Clippy, archgate and the linter's `ban-ts-comment` ask for a reason. The linter's own comments, Svelte, Fallow, ShellCheck and cargo-deny do not.

## Consequences

- Searching for a directive shows a list of what does not fit, and why.
- Whether a reason is good is left to the review.

## Enforced by

- `docs/decisions/GEN-007-exceptions-say-why.rules.ts` checks the tools that do not ask for a reason. Clippy's `allow_attributes_without_reason` does the same for Rust.
