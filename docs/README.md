# Documentation

What the app does, why it was built that way, and what is being changed. Agents forget everything between sessions, so whatever is agreed belongs here.

| Question                           | Where                                                       | Changed by                       |
| ---------------------------------- | ----------------------------------------------------------- | -------------------------------- |
| What does the app do?              | [`openspec/specs`](../openspec/specs)                       | Finishing a change               |
| What are we changing, and why?     | [`openspec/changes`](../openspec/changes)                   | `mask change`                    |
| What did we change before?         | `openspec/changes/archive`                                  | Finishing a change               |
| Why is it built this way?          | [`docs/decisions`](decisions)                               | `mask decide`                    |
| Where does code go, how to check?  | [`AGENTS.md`](../AGENTS.md)                                 | Hand, when a tool cannot enforce |
| How to do what most apps need?     | [`docs/recipes.md`](recipes.md)                             | Hand <!-- #tauri -->             |
| How to write which test?           | [`docs/testing.md`](testing.md)                             | Hand                             |
| How to see what the app does?      | [`docs/running-app.md`](running-app.md)                     | Hand <!-- #web -->               |
| How to add a variable?             | [`docs/environment-variables.md`](environment-variables.md) | Hand                             |
| What can agents do in the sandbox? | [`docs/sandbox.md`](sandbox.md)                             | Hand                             |
| How to use Nix instead of mise?    | [`docs/nix.md`](nix.md)                                     | Hand                             |
| How to change the template?        | [`docs/template.md`](template.md)                           | Hand <!-- #template -->          |
| What can agents be taught?         | [`skill-library`](../skill-library), if you want            | Hand                             |

## Three levels

|                    | `prototype`                      | `feature`                                 | `repair`                                       |
| ------------------ | -------------------------------- | ----------------------------------------- | ---------------------------------------------- |
| For                | Finding out if an idea is good   | What other work will build on             | Bugs, regressions and maintenance              |
| Looks              | Ahead, briefly                   | Ahead, by trying                          | Back, once it is fixed                         |
| Documents          | proposal, tasks                  | proposal, design, specs, tasks            | report, tasks, _the fix_, retrospective        |
| You are asked      | Whether to keep it               | About what cannot be tried out            | Only if the design turns out to be the problem |
| Changes the specs? | No                               | Always, unless nobody can tell the change | If they were silent or wrong                   |
| Ends with          | Kept or Dropped, or as a feature | Specs that say what the app does now      | Unchanged, Corrected or To discuss             |

Choose the lightest that fits. Typos, upgrades and refactoring that need no explanation need no documents.

**A feature is designed by trying.** The proposal names the riskiest unknown. The design starts rough, builds something small to answer it, and is corrected until no question is open. Only then are the specs and tasks written, so they rarely have to be redone.

**A repair fixes first.** The report says what is wrong and how to see it, not why. The fix can be merged on its own. The retrospective follows once the cause is known, and asks what let it through. If the design is at fault, it hands over to a new feature.

## Working on a change

```bash
mask change new feature dark-mode
```

```bash
mask change next dark-mode
```

`next` says which document to write and what belongs in it, or which tasks are open. Repeat it until it says that everything is done. Agents do the same, so asking for "a prototype of dark mode" is enough.

```bash
mask change finish dark-mode
```

`finish` checks the change, merges its specs into `openspec/specs` and moves it to the archive. Do this in the pull request that completes the work. If a prototype turns out to be worth building on, `mask change promote dark-mode` makes it a feature and keeps what is there.

Without Mask, `scripts/docs.sh` takes the same commands.

## What is checked

`mask check docs` runs these, and so does CI:

- Specs have requirements with examples, and a change to one does not lose any of them (OpenSpec). A feature without specs is only an error once its pull request is no longer a draft.
- Documents answer everything their template asks, in the right order, with no open questions or unfinished tasks left behind ([GEN-001](decisions/GEN-001-three-levels-of-change.md)).
- Decisions are complete, what enforces them still exists, and links in any document lead somewhere ([GEN-002](decisions/GEN-002-recorded-decisions.md)).

It also runs the rules of decisions about code: [GEN-005](decisions/GEN-005-states-in-types.md), [GEN-006](decisions/GEN-006-proofs-before-tests.md), [GEN-007](decisions/GEN-007-exceptions-say-why.md) and [DATA-001](decisions/DATA-001-migrations-only-move-forward.md), which is about SQL. They work in any project. To use one elsewhere, copy its two files and `rules.d.ts`.

No tool can tell whether a document is true, or whether a change should have had one. That is what reviews are for.

## Adapting it

- **What a document asks for:** edit its template and its instructions in `openspec/schemas/<level>`. The checks read the headings from the template.
- **What agents should know while writing:** `context` in `openspec/config.yaml`.
- **A new rule:** first look for a tool in AGENTS.md that can check it. Otherwise, write a `.rules.ts` file next to the decision, and see it fail once.

OpenSpec also has skills for Claude Code and other agents. They are not installed, because `mask change next` gives the same instructions to every agent. To have them anyway:

```bash
pnpm exec openspec init --tools claude
```

OpenSpec and archgate report anonymous usage unless told not to. `scripts/docs.sh` and `mise.toml` turn that off.
