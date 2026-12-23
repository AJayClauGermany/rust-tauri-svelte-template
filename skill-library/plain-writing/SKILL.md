---
name: plain-writing
description: Makes text short, concrete and unambiguous. Use when writing or editing documentation, specs, decisions, error messages, or instructions for agents.
license: MIT
metadata:
  adapted-from: https://github.com/cursor/plugins/tree/main/pstack (technical-writing, unslop), https://github.com/mattpocock/skills (writing-for-agents)
---

# Plain writing

Write so that a tired reader understands it the first time.

## Sentences

- One thought in each. Split what has to be read twice.
- Say who does what, in the present tense. Give instructions as commands, with the condition first: "If the check fails, run…".
- Use the short, common word, and the exact name of the file, command or button. Call each thing by one name everywhere.
- Give the number or the example instead of the adjective: "after 200 ms", not "quickly".
- Make sure that every "it" and "this" can only mean one thing.

## Remove

- What the reader can see in the code, or in the output of `--help`.
- Announcements, summaries of what was just said, praise and hedging.
- Words that could stand in any project: robust, seamless, powerful, crucial, leverage, ensure.
- "Not just X, but Y", lists of three for the rhythm, and metaphors.
- Dashes that hide a second sentence. Use a period.

## Structure

- Decide what the text is for: learning, doing, looking something up, or understanding why. Mixing them serves nobody. Split it and link.
- Put each fact in one place and link to it. A copy becomes wrong.
- Headings say what the section says.

## For agents

- Text that is always loaded, such as AGENTS.md, costs attention in every session. Keep it to what cannot be found by looking: conventions, reasons and traps. Point to the rest, and say when to read it.
- Say what to do. "Do not" is for hard limits, next to what to do instead.
- Give every step an end that can be checked: "until `mask check` passes", not "until it is good".
- For each sentence, ask what an agent would do differently without it. If nothing, delete it. If a tool could check it, make the tool do so.

Afterwards, read it once as someone who has never seen this project, and run every command in it.
