---
name: prototype
description: Builds something small and temporary to answer one question. Use to compare layouts, to find out whether a state model works, or for the "Tried" section of a design.
license: MIT
metadata:
  adapted-from: https://github.com/mattpocock/skills (prototype)
---

# Prototype

Code that answers a question and is then thrown away. Write the question down first. Without one, you are building the feature.

## What should it look like?

1. Build three versions on the page where it will live, with its real data and surroundings. An empty page makes everything look good.
2. Make them differ in structure: what comes first, what is hidden, what one does with it. Three colours of the same layout are one version.
3. Switch between them with `?variant=a`. For states that are hard to reach, add a scenario to `web/src/lib/mocks` and open it with `?mock=`.
4. Run `mask look "/?variant=a"` for each version. Look at the screenshots yourself before you show them.

Expect an answer like "the header of A with the list of C". Build that.

## Does this logic work?

1. Write it as plain types and functions in `crates/core`, without storage or interface.
2. Run it through the cases that worry you, from the CLI or from a test that prints each state. Show the whole state after each step, not only the result.
3. Try to reach a state that should be impossible. If you can, change the types until you cannot.

This part may survive, because it is pure. Everything around it goes.

## Rules

- One command starts it. State lives in memory.
- No polish, no abstractions, and no tests beyond what answers the question.
- Work on a separate branch, so that nobody merges it by accident.
- When you have the answer, write the question, the answer and what it changes into the proposal or the design. Then build the real thing properly instead of cleaning up the prototype.
