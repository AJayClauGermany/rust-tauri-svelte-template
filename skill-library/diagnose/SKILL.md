---
name: diagnose
description: Finds the cause of a bug by reproducing it first. Use when something is broken, slow or fails only sometimes, and the cause is not obvious.
license: MIT
metadata:
  adapted-from: https://github.com/mattpocock/skills (diagnosing-bugs), https://github.com/cursor/plugins/tree/main/pstack (principle-fix-root-causes, principle-attack-the-premise)
---

# Diagnose

## 1. Get one command that fails

This is most of the work. With a command that fails because of this bug, the cause can be searched for. Without one, you are guessing. Try in this order:

1. A test in `crates/core`, if the bug is in the logic.
2. `mask cli "…"`, for the core as a whole.
3. `mask look "/path" "Button"`, or a Playwright test, for the interface.
4. `mask e2e web` against `mask e2e desktop`, if only one platform is affected. `/dev/contract` shows the same checks in the app.
5. `git bisect run`, if it used to work.

It has to show what the user described, not some other failure nearby. If it fails only sometimes, repeat it or add load until it fails often enough to tell a fix from luck. Then make it fast, and remove everything it does not need to fail.

If you cannot reproduce it, stop. Say what you tried, and ask for a log, a recording or access. Remove secrets from everything you quote.

## 2. Find the cause

Write down three to five possible causes, most likely first, each with a prediction: "If the store is read too early, a delay makes it worse". An idea without a prediction cannot be tested.

Test one at a time and change one thing at a time. Prefer a debugger or one precise log line to many. Give temporary logs a unique mark such as `[DEBUG-a4f2]`, to find them all again.

If two fixes based on the same idea have failed, test the idea and not a third fix.

## 3. Fix it where it starts

The cause is the first place that did something wrong, not where it was noticed. Is the state that led to it allowed? If so, handle it there. If not, find what produced it. An extra check, a retry or a default value where it surfaced only hides it.

See your command fail, make the change, and see it pass. Search for the same mistake elsewhere. Remove the temporary logs.
