---
name: pull-request
description: Describes a change so that it can be reviewed in a minute, and brings it to the point of merging. Use when opening, updating or finishing a pull request.
license: MIT
metadata:
  adapted-from: https://github.com/t3dotgg/tstack (file-pr, babysit-pr, modernize)
---

# Pull request

## Before

- Read the whole diff against the latest `main`. Remove what does not belong.
- Run `mask check` and `mask test`. Finish the change with `mask change finish <name>` if this completes it.
- Is one already open for this branch? Then update it.

## Describe

- **Title**: what gets better and for whom, in the style of `git log`. "Keep the name after a restart", not "Refactor storage layer".
- **First paragraph**: the problem as the user would tell it, then the solution. Not a list of files.
- **Proof**: what you ran and what happened. Add screenshots from `mask look` if something looks different. Say what you did not check.
- **Link** the change in `openspec/changes` and any decision. Do not repeat them.

Check the text and the images for secrets and private details.

## Until it can be merged

- Treat each review comment as a claim. Check it against the code, then fix it or answer with evidence.
- Find out why a check failed before you run it again. "Flaky" is a finding, not an explanation.
- If `main` has moved on, ask more than whether it still merges. Was the problem solved in another way? Did something this relies on change?
- If the fixes make it clearly larger, stop and ask.

The user merges, unless they told you to.
