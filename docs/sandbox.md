# The sandbox for agents

`mask agent claude` runs an agent with the limits in `fence.jsonc`. It works the same with `codex`, `opencode`, `pi` and any other command. [GEN-004](decisions/GEN-004-agents-in-a-sandbox.md) says why.

If `FENCE_SANDBOX` is set, you are in it:

- Only some websites are reachable. Where to start reading: `/llms.txt` at svelte.dev, tauri.app, viteplus.dev, shadcn-svelte.com, mise.jdx.dev and varlock.dev, and `https://docs.rs/<crate>`. If you need another, ask the user to add it to `fence.jsonc`.
- These cannot be changed: `fence.jsonc`, `.env*`, `maskfile.md`, `mise.toml`, `shell.nix`, `nix/`, `scripts/agent.sh`, `scripts/env.sh` and Git's configuration and hooks. Show the user the change you want instead.
- There are no logins for Git, `gh` and npm. Commit, and leave pushing, publishing and changes on GitHub to the user.
- Values of secrets are hidden. Read `.env.schema`, and ask the user to run `mask env`.

Do not work around a limit. Say what was blocked and why you need it.

<!-- #region web -->

## Browsers on macOS

Chromium needs more from macOS than fence allows, and some of it cannot be set in `fence.jsonc`. So `web/playwright.config.ts` tells Chromium to do without, for `mask look`, `mask browser` and the tests. Any other way of starting Chromium crashes, unless it does the same:

| Blocked                                               | Instead                                                                          |
| ----------------------------------------------------- | -------------------------------------------------------------------------------- |
| Reading `kern.hv_vmm_present`                         | `--disable-features=PartitionAllocMemoryTagging`, the only feature that reads it |
| Sockets in the temporary folder of the user           | `MAC_CHROMIUM_TMPDIR=/tmp/fence`                                                 |
| Crash reports in `~/Library`                          | `BREAKPAD_DUMP_LOCATION=/tmp/fence/crashpad`                                     |
| Mach services, by which its processes find each other | `macos.mach` in `fence.jsonc` allows them                                        |

If a new version of Chromium crashes, this shows what was blocked. Run it outside of the sandbox, and `mask look` inside:

```bash
log stream --style compact --predicate 'eventMessage CONTAINS "_SBX"'
```

<!-- #endregion web -->
