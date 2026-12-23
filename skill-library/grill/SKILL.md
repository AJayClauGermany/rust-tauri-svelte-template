---
name: grill
description: Questions a plan until nothing is assumed. Use when the user says "grill me", or wants to think an idea through before a proposal is written.
license: MIT
metadata:
  adapted-from: https://github.com/mattpocock/skills (grilling)
---

# Grill

Interview the user until you both mean the same thing. Then write it down, not before.

A plan is a tree: each decision opens others. Work through it in rounds.

1. Find every decision that can be made now, without guessing the answer to another one.
2. Look up the facts yourself, in the code, `openspec/specs` and `docs/decisions`. Ask the user only for decisions.
3. Ask all of the round's questions at once, numbered. Recommend an answer to each and say why in one sentence, so that "yes" is a complete reply.
4. Wait. The answers settle some branches and open others. Start the next round with those.

Ask for examples when a word could mean two things: "Is a deleted note gone, or in a bin? What does the list show then?" If an answer contradicts a spec, a decision or an earlier answer, say so at once.

You are done when no branch is open and nothing is silently assumed. Summarise it in at most ten lines and ask whether that is right. Once the user agrees, start the change at the level that fits and fill in its proposal from the summary. What was rejected goes under "Left out".
