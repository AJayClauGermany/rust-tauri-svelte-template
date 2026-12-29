# Design

## Approach

Comments mark the parts of files that not every project needs, such as `#region example` or `#tauri` at the end of a line. `scripts/regions.sh` removes those parts, or only the comments. `scripts/eject.sh` and `scripts/init.sh` use it, then remove whole files and set names. `docs/template.md` lists the marks.

`about` returns the version. It goes through `crates/core`, Tauri, WebAssembly, `platform/`, the contract and the command line, and `App.svelte` shows it. In the web shapes, it is read from `package.json` or asked from the server. Everything that greets is marked as example, and nothing outside the marks uses it.

`scripts/init.sh check` compares the name of the repository with that of the template. It is the first step of `mask check`, and a job of the Template workflow, whose other jobs only run in the template.

`mask eject desktop` removes the service worker, the manifest and their tests. The frontend still runs in a browser during development and tests, and `platform/index.ts` leaves that part out of builds.

`builds.yml` builds the app for Linux and macOS, and starts it. `setup.yml` only runs for pull requests that change the setup.

The rule `GEN-002/working-links` checks links. `scripts/docs.sh finish` corrects those that lead out of a change, since the archive is one folder deeper.

## Tried

On Linux, with every shape ejected into a copy, before and after `mask init`.

- **Does something small enough keep every shape in use?** Yes, `about`. Two things were still unused after `mask init`. `thiserror` is part of the example now, and `about` is traced, so that `tracing` is not. In the web shapes, a component test for the page keeps `Root.svelte` in use.
- **Can marks survive the formatter?** At the end of a line, yes, in Rust, TypeScript, TOML, YAML, Bash and Markdown. In Svelte and HTML it moves them to a line of their own, so `regions.sh` rejects those, and such files use regions.
- **Does Mask read a `maskfile.md` with such comments?** Yes.
- **Does a macOS app without a certificate start?** With `signingIdentity` set to `-`, yes: [FreeTube Profile Manager](https://github.com/AJayClauGermany/freetube-profile-manager/pull/1) is built that way, and its CI starts it on Apple silicon.
- **Do links stay correct when a change is finished?** This change went through it, and the rule passes.

## Decisions

- **Marks in the real files, instead of a second copy of each.** A copy falls behind without anyone noticing. Marks are checked with everything around them, but every reader sees them until `mask init` has run.
- **The check compares the name of the repository,** instead of looking for names of the template. It also works for a project that has already changed some of them.
- **`mask init` does not choose the shape.** Each step can be looked at and undone by itself.
- **A changelog instead of updates by themselves,** because projects change the same files as the template.

None of these binds later changes, so none is recorded in `docs/decisions`.

## Risks

- **Something new belongs to the example, but is not marked.** The Template workflow runs every check after `mask init`, and fails if something is unused or missing.
- **A fork of the template with another name** has to run `mask init`, or remove the check.
- **The changelog is forgotten.** Nothing checks that. `docs/template.md` asks for it.

## Open questions

None
