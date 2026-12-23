# Skill library

Skills that were adapted to this repository, to pick from. **Nothing here is active.** Agents look for skills in `.claude/skills` or `.agents/skills`, not in this folder, and nothing else in this repository depends on it.

## Using one

Copy its folder, for example for Claude Code:

```bash
mkdir -p .claude/skills && cp -r skill-library/grill .claude/skills/
```

Other agents, such as Codex, Copilot and OpenCode, read `.agents/skills`. From then on, the copy belongs to your project: edit it freely. The agent uses it when its description matches, or when you type `/grill`. To stop, delete the copy.

Start with one or two, and add another when you notice that it is missing. Every active skill takes attention in every session.

To make a level always use a skill, add a rule to `openspec/config.yaml`:

```yaml
rules:
  proposal:
    - Use the grill skill before writing.
```

## The skills

| Skill                                             | Teaches agents to                                 | Fits                               |
| ------------------------------------------------- | ------------------------------------------------- | ---------------------------------- |
| [grill](grill/SKILL.md)                           | Ask until nothing is assumed                      | Proposal of a `feature`            |
| [prototype](prototype/SKILL.md)                   | Answer one question with code that is thrown away | `prototype`, design of a `feature` |
| [record-decision](record-decision/SKILL.md)       | Tell which decisions to record, and how           | Design of a `feature`              |
| [diagnose](diagnose/SKILL.md)                     | Reproduce a bug before explaining it              | Report and fix of a `repair`       |
| [retrospective](retrospective/SKILL.md)           | Prevent a mistake instead of noting it            | Retrospective of a `repair`        |
| [blast-radius](blast-radius/SKILL.md)             | Prove that a change breaks nothing elsewhere      | Before merging                     |
| [adversarial-review](adversarial-review/SKILL.md) | Have someone else try to break it                 | Design, or before merging          |
| [pull-request](pull-request/SKILL.md)             | Describe a change, and bring it to merging        | Finishing any change               |
| [interface-design](interface-design/SKILL.md)     | Give an interface a look of its own               | Anything visible                   |
| [plain-writing](plain-writing/SKILL.md)           | Write short, concrete text, for people and agents | Every document                     |

## Where they come from

Each file names its source. They were rewritten rather than copied: shorter, with this repository's commands, and without what AGENTS.md or a tool already covers. [NOTICE.md](NOTICE.md) has the licenses.

| Collection                                                                   | Taken                                                            | Left out, and why                                                                                                                                                                                                                                                                                          |
| ---------------------------------------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [mattpocock/skills](https://github.com/mattpocock/skills)                    | grill, prototype, diagnose, retrospective, parts of three others | `to-spec`, `to-tickets` and `implement`: OpenSpec does this. `triage`: needs an issue tracker. `tdd`: "Prove it, or else test it" in AGENTS.md is stricter. `codebase-design`: good, but the boundaries here are already fixed and enforced                                                                |
| [cursor/plugins, pstack](https://github.com/cursor/plugins/tree/main/pstack) | blast-radius, parts of five others                               | `poteto-mode`, `arena` and `swarm`: made for Cursor and several models at once. Most `principle-*`: AGENTS.md or a tool covers them. `statechart` and formal verification: worth a look for complicated state                                                                                              |
| [t3dotgg/tstack](https://github.com/t3dotgg/tstack)                          | pull-request, the rounds in adversarial-review                   | `full-send`: merges without asking. `council`: needs models from three providers. `catch-up` and `takeover`: `openspec/changes` already says where things stand                                                                                                                                            |
| [anthropics/skills](https://github.com/anthropics/skills)                    | interface-design                                                 | `skill-creator`: useful for writing your own, install the original. `webapp-testing`: `mask look` and Playwright are here. `doc-coauthoring`: no license file, and `grill` with OpenSpec covers it. The Office skills: for documents, not for code. All but `doc-coauthoring` can be used under Apache 2.0 |
| [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills)      | Nothing                                                          | Nearly all are about React, Next.js or Vercel. `web-design-guidelines` works for any interface and is good for a review of accessibility: install the original                                                                                                                                             |
| [intent-driven-dev](https://github.com/intent-driven-dev)                    | Parts of record-decision and adversarial-review                  | `gherkin-authoring` and `spec-as-source`: run specs as tests, which repeats the tests here. `openspec-git-discipline`: a plan has to be merged before the work starts, which is too slow here. `c4-diagrams`: worth a look once there are several systems                                                  |

[GEN-003](../docs/decisions/GEN-003-skills-are-chosen.md) records why the library works this way.
