---
name: retrospective
description: Turns a mistake into something that prevents the next one. Use after a fix, for the retrospective of a repair, or when the user has to correct the same thing twice.
license: MIT
metadata:
  adapted-from: https://github.com/mattpocock/skills (retro), https://github.com/cursor/plugins/tree/main/pstack (correct, principle-encode-lessons-in-structure)
---

# Retrospective

The aim is a change to the repository, not a lesson. Assume that the next agent sees only the files it opens, copies the nearest example, and takes the shortest way that compiles.

1. **Find where it began.** Read the history of the code that was wrong: `git log -L` and the pull requests. What did the author know, and what would have had to be in front of them? Separate what the record says from what you infer.
2. **Find the gap.** Which type, rule, test, spec or decision should have caught this? Was it missing, too weak, or switched off?
3. **Look for others.** Search for the same mistake elsewhere, in the code and in earlier retrospectives in `openspec/changes/archive`. If it happened before, whatever was done then did not work.
4. **Close the gap** at the first level that works, as in "Prove it, or else test it" in AGENTS.md: a type, generated code, a rule, a unit test, an end-to-end test. A sentence in AGENTS.md is the last resort, because nothing fails when someone skips it.
5. **Prove it.** Undo the fix and see the new check fail. Then restore the fix.
6. **Check the documents.** Were the spec and the decisions right? If the design itself allowed this, explain that to the user before you change it.

Also look at how the work went. What took long to find, and could a pointer have helped? Which instruction in AGENTS.md changed nothing, and can go?
