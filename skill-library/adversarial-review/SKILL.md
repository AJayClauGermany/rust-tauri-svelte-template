---
name: adversarial-review
description: Has a fresh reviewer try to break a change or a design, and keeps only what it can prove. Use before merging something important, or when the user asks for a second opinion.
license: MIT
metadata:
  adapted-from: https://github.com/cursor/plugins/tree/main/pstack (interrogate), https://github.com/t3dotgg/tstack (sol-loop), https://github.com/intent-driven-dev/intent-driven-template (adversarial-reviewer)
---

# Adversarial review

Whoever wrote something is the worst judge of it. Give it to a reviewer that starts without your context, on a different model if you can choose.

## Brief

Tell the reviewer what to review, the intent in one or two sentences, what is out of scope, and what was already checked. Then:

> Try to break this. Read the surrounding code. Look for wrong behaviour, broken callers, and differences from the intent and from `openspec/specs`. Prove each finding by running something: give the command, what it printed and what it should have printed. Leave out style, naming and what you could not run. Prefer the smallest fix, and say what could be deleted. Change nothing. "No findings" is a good answer.

For a design, ask for the case it does not cover, the assumption it depends on most, and something simpler that would do.

## Findings

1. Run each command yourself. Drop what you cannot repeat.
2. Fix what breaks the intent, with the smallest change. For what you reject, give the evidence.
3. If behaviour changed, ask the same reviewer to look at the open findings and the new changes only.
4. Stop when nothing important is left, or after three rounds. If you still disagree, give the user both sides in two sentences each.

If the fixes make the change clearly larger, stop and ask. Reviews tend to add things.

Report what was found and fixed, what was rejected and why, and what nobody checked.
