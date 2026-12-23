---
id: GEN-001
title: Every change is documented at one of three levels
domain: general
rules: true
files: ["openspec/**"]
---

## Context

Agents write most of the code, and forget everything between sessions. What was agreed has to be in the repository, or the next session guesses. One process for everything does not work: it is too slow for an idea that may be thrown away, and asks a bug fix for a design it does not need.

## Decision

A change is a folder in `openspec/changes` with the documents of its level. [OpenSpec](https://openspec.dev) says which document comes next and merges finished specs into `openspec/specs`.

- `prototype`: proposal, tasks. To find out whether an idea is any good.
- `feature`: proposal, design, specs, tasks. For what other work will build on. The design is tried out before the specs are written.
- `repair`: report, tasks, then a retrospective. The fix comes first. What it teaches comes after, when the cause is known.

A change that alters no behaviour and needs no explanation, such as a typo or an upgrade, needs no documents.

## Instead of

- **OpenSpec's own schema for everything.** It has no place for a retrospective, and asks for specs before anything was tried.
- **The [intent-driven schemas](https://github.com/intent-driven-dev/openspec-schemas).** They add a separate document for reviewing decisions to every change. Here, the design links to the decisions it made.
- **OpenSpec's skills for Claude Code.** They repeat what the command line already says, and load into every session. See GEN-003.

## Consequences

- OpenSpec checks only that a document exists, and finishes a change with open tasks if told to. The rules below close these gaps.
- A feature fails `mask check` until it has specs, so it cannot be merged half-planned.
- OpenSpec recommends its archive skill over the command that `mask change finish` uses, which gets fixes but no new features. Reconsider when that command goes away.

## Enforced by

- `docs/decisions/GEN-001-three-levels-of-change.rules.ts` checks that documents are complete and in order.
- `openspec/schemas/feature/schema.yaml` and the two beside it define the levels.
