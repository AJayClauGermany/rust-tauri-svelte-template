---
id: GEN-002
title: Decisions are recorded, and enforced by a tool where possible
domain: general
rules: true
---

## Context

Code shows what was decided, but not why, or what was rejected. Without that, someone proposes the rejected option again, or removes something odd that was deliberate. A decision that only exists as text is also forgotten.

## Decision

Record a decision in `docs/decisions` when all three are true: it is expensive to reverse, it surprises someone who does not know the reason, and there was a real alternative.

- Decisions are in force once they are on `main`. Reviewing the pull request accepts them.
- Links in documents lead somewhere, or the reasons are as good as lost.
- Each one names what enforces it. Prefer the tools listed in AGENTS.md. Write an [archgate](https://cli.archgate.dev) rule only for what none of them can check, such as the documents themselves.
- To change a decision, write a new one with `supersedes: <ID>` in its header, and move the old one to `docs/decisions/superseded`. Agents then only find those in force. An ID is never used again.

## Instead of

- **`.archgate/adrs`, where archgate looks by default.** Search tools skip hidden folders, so agents would not find them.
- **A status in each file.** It has to be kept up to date by hand. The folder cannot disagree with itself.
- **Checking code with archgate rules.** Fallow, the linter, Clippy and cargo-deny understand the code. archgate reads text, or the syntax of a few languages without Rust and Svelte.

## Consequences

- Moving a file that a decision names fails the check, which is the moment to look at the decision again.
- archgate downloads its program from GitHub on first use.

## Enforced by

- `docs/decisions/GEN-002-recorded-decisions.rules.ts` checks that decisions are complete, and name files that exist. It also checks the links in every document but those of finished changes, which describe how things were.
