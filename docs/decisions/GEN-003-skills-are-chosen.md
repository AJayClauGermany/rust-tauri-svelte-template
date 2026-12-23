---
id: GEN-003
title: Skills are chosen for each project, one at a time
domain: general
rules: true
files: ["skill-library/**"]
---

## Context

Skills are instructions that agents load by themselves when a description seems to match. Good collections exist, but each skill takes attention in every session, and several that match the same request compete. A template would hand all of them to every project made from it.

## Decision

`skill-library` holds skills that were adapted to this repository. No agent looks there. To use one, copy its folder to where the agent does, as `skill-library/README.md` describes. Nothing else in this repository depends on a skill.

## Instead of

- **Installing the original collections.** They assume other tools and issue trackers, and repeat or contradict AGENTS.md.
- **A folder called `skills`.** Some agents and installers look there.

## Consequences

- A copied skill no longer follows changes in the library. That is intended: a project may edit its own.
- Projects that want none can delete the folder and this decision.

## Enforced by

- `docs/decisions/GEN-003-skills-are-chosen.rules.ts` checks that each skill is usable once copied, listed, and says where it comes from.
