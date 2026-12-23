---
name: record-decision
description: Decides whether a choice is worth recording, and writes it down so that it helps later. Use when a design settles something that will bind future changes.
license: MIT
metadata:
  adapted-from: https://github.com/mattpocock/skills (domain-modeling), https://github.com/intent-driven-dev/skills (architectural-decision-records)
---

# Record a decision

## Is it worth it?

Only if all three are true:

- **Expensive to reverse.** Otherwise, just reverse it.
- **Surprising.** Someone will look at it and wonder why, or "fix" it.
- **A real choice.** There was an alternative that a sensible person might have taken.

Typical ones: where a boundary runs, what owns which data, a dependency that is hard to replace, a deliberate exception, a limit that the code does not show, and something obvious that was rejected for a reason that is not.

Everything else stays in the design of its change.

## Writing it

1. Read `docs/decisions`. If one covers this, follow it or supersede it. Do not write a second.
2. Run `mask decide <domain> "<title>"`. The title states the decision: "Sync through a server", not "Sync strategy". One decision for each file.
3. Fill in the sections:
   - **Context**: the forces, not the history. Write "Unknown" where you would have to guess. An invented reason is worse than none.
   - **Decision**: what to do, so that someone can follow it without reading the rest.
   - **Instead of**: the strongest case for each alternative, then why it lost. If you cannot name a case for it, it was not an alternative.
   - **Consequences**: include what gets worse, and what would make you reconsider.
   - **Enforced by**: see below.
4. In the header, narrow `files` to what it concerns.
5. Show it to the user. It is accepted by merging it.

## Enforcing it

Find the tool in AGENTS.md that can fail when someone does otherwise, extend it, and see it fail once. Name the file. "Nothing" is an honest answer for a judgement, and it needs its reason.

## Replacing one

Write the new decision with `supersedes: <ID>` in its header, and say in its context what has changed since. Move the old one, with its rules, to `docs/decisions/superseded`. Leave its text as it was.
