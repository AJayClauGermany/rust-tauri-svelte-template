# Design

## Approach

`mise.toml` installs fence and varlock outside of the repository, where agents cannot replace them.

`scripts/agent.sh` starts varlock, which removes the secrets, which starts fence with `fence.jsonc`, which starts the agent. If a secret in the schema has `@proxy`, varlock's proxy starts too. Requests that fence does not allow itself then go to varlock, which adds the secret for its domain and refuses the rest.

`scripts/env.sh` is the only other place that calls varlock. `crates/env` and `web/src/lib/platform/env.ts` are generated.

## Tried

Everything ran on Linux, as a normal user and with invented secrets.

- **Is fence or srt easier?** Both blocked the same things in the same test. fence needs one file, which it finds by itself, and maintains a template for most agents. srt needs `--settings`, and every folder an agent uses listed by hand. fence it is.
- **Does Landlock hold as well as bubblewrap?** nono uses Landlock, which cannot protect a single file in a writable folder. An agent changed `.env.schema`, and the command it added ran outside the sandbox. bubblewrap refused the same change.
- **Can an agent plant `.env.local`?** Yes, when the file did not exist yet: fence cannot protect what is not there. The script now creates it first.
- **Can an agent point varlock elsewhere?** Yes, with `varlock.loadPath` in `package.json`. Every call now names the path.
- **Does injecting work through fence?** At first the certificate was missing, because fence gives the sandbox its own `/tmp`. With another folder, a website that wants the right password answered 200, while the agent saw only the placeholder.
- **Does injecting open the network?** Yes. varlock lets unknown domains through unless told otherwise. `mask sandbox` found this. The schema now sets `egress=strict`.
- **Do agents start?** Claude Code, Codex, OpenCode and Pi do. Codex could not run commands, because its own sandbox does not start inside another. The script turns that one off.
- **Does the work of an agent succeed?** Tests of the core and the frontend, the end-to-end tests in a browser and committing did. `pnpm install` failed when it set up Git hooks, so `prepare` skips that in the sandbox.
- **Do the generated types fit?** Yes. Rust's do not follow our lints, so they are a crate of their own.

## Decisions

- fence with bubblewrap and Seatbelt, and varlock for the schema: [GEN-004](../../../../docs/decisions/GEN-004-agents-in-a-sandbox.md).
- Variables are required secrets unless the schema says otherwise, so forgetting a mark is harmless.
- The script refuses to start where Linux forbids private networks. fence alone would continue, and programs that ignore the proxy could then reach any website.
- No secret is injected by default. The template has none that agents need.

## Risks

- **macOS is untested.** Both tools have builds for it, and `mask sandbox` shows whether it works.
- **Signing in is untested**, and so is Antigravity. The domains come from the documentation of Anthropic and Google. Those for ChatGPT come from OpenAI's general advice. A blocked one shows up as a failed connection.
- **fence, varlock and its Effect plugin are young.** Their versions are pinned. varlock calls its proxy a preview.
- **The sandbox is not made for hostile code.** fence says so itself. It limits accidents and most of what a misled agent could do.

## Open questions

None
