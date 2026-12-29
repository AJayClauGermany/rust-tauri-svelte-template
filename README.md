# Rust + Tauri + Svelte template

<!-- #region template -->

A template for apps that run on the desktop and as an installable web app, from the same frontend. It also becomes an app for the desktop only, a pure Rust project or a pure web project.

## Starting a project

1. Create a repository from this template, and [set up your computer](#setup).
2. If you do not need all of it, choose [another shape](#shapes), such as `mask eject desktop`, and commit that.
3. Give it a name. This also removes the example, `mask eject`, and what is only about the template:

   ```bash
   mask init "My Notes" --identifier org.example.my-notes --icon notes.svg
   ```

   The identifier says where the app keeps its data, so choose one that nobody else has and that you will not want to change. Without an icon, the one of the template gets another colour.

4. Run `mask check`, look at the changes, and commit them. Until then, `mask check` and CI fail in every repository but this one.

What is left shows its name and version, and passes every check. [AGENTS.md](AGENTS.md) explains how to add a feature. [CHANGELOG.md](CHANGELOG.md) says what projects that already exist should take over.

## Shapes

| Project     | Interface                                            | Backend                                                     | Command                    |
| ----------- | ---------------------------------------------------- | ----------------------------------------------------------- | -------------------------- |
| Tauri app   | Svelte, on the desktop and in browsers               | Rust, through Tauri or as WebAssembly                       | None, this is the template |
| Desktop app | Svelte, on the desktop                               | Rust, through Tauri                                         | `mask eject desktop`       |
| Rust        | A command line, a terminal interface, or one you add | Rust, called directly                                       | `mask eject rust`          |
| Static site | Svelte, with the pages and routing of SvelteKit      | None                                                        | `mask eject web`           |
| Web server  | The same                                             | SvelteKit, through an endpoint                              | `mask eject web --server`  |
| Web server  | The same                                             | SvelteKit, through remote functions, which are experimental | `mask eject web --remote`  |

Mask and mise stay, without the commands and tools that the shape does not need. So do the sandbox for agents and `.env.schema`, which then generates types for the languages that are left. A desktop app still runs in a browser during development and tests, because that is quicker. CI ejects and tests every shape on each change, so none can quietly break. [docs/template.md](docs/template.md) explains how it works.

[ARCH-003](docs/decisions/ARCH-003-sveltekit-only-without-rust.md) says why SvelteKit is only used without Rust. <!-- #tauri -->

<!-- #endregion template -->

## Where things are

| Folder           | Contains                                                           |
| ---------------- | ------------------------------------------------------------------ |
| `crates/core`    | Application logic, no Tauri <!-- #rust -->                         |
| `crates/cli`     | Command-line interface to the core <!-- #rust -->                  |
| `crates/storage` | Key-value storage, as a JSON file or SQLite <!-- #rust -->         |
| `crates/desktop` | Tauri shell around the core <!-- #tauri -->                        |
| `crates/env`     | Environment variables, generated from `.env.schema` <!-- #rust --> |
| `crates/wasm`    | The core as WebAssembly, for browsers <!-- #tauri -->              |
| `web`            | The interface, in Svelte <!-- #web -->                             |
| `openspec`       | What the app does, and the changes in progress                     |
| `docs`           | How things are done, and why they are built this way               |
| `skill-library`  | Skills for agents, to pick from. Inactive until copied             |

## Setup

[mise](https://mise.jdx.dev) installs everything, in the versions this project uses. [Install it and activate it in your shell](https://mise.jdx.dev/getting-started.html), then run this in the repository:

```bash
mise trust && mise bootstrap
```

On Debian and Ubuntu, that includes system libraries, and asks before installing them. Elsewhere, install [what Tauri needs](https://v2.tauri.app/start/prerequisites/) yourself first. If you only work on the interface, leave them out with `mise bootstrap --skip packages`. <!-- #tauri -->

If your own mise configuration has a `[bootstrap]` section, this applies it too.

Where a host is blocked, as in many cloud sessions, `scripts/setup-without-mise.sh` installs the same tools from crates.io, npm and apt. It needs Node.js, pnpm and rustup.

If you use Nix, `nix-shell` has the tools instead of mise. [docs/nix.md](docs/nix.md) explains it.

From then on, [Mask](https://github.com/jacobdeichert/mask) runs everything, so there is no need to remember what uses pnpm and what uses Cargo.

<!-- #region tauri -->

```bash
mask dev desktop
```

<!-- #endregion tauri -->

`mask dev` runs the app in a browser, at http://localhost:5173. <!-- #web -->

`mask --help` lists all commands, and [maskfile.md](maskfile.md) shows what each one runs. [AGENTS.md](AGENTS.md) explains how to add a feature.

<!-- #region tauri -->

## Trying it without setting anything up

CI builds the app for every pull request. On the page of the repository, open Actions, then Builds, then the latest run. The files are at the bottom, below "Artifacts". Downloading them needs an account at GitHub.

- **macOS:** open the `.dmg` and drag the app to your applications. macOS blocks it at first, because it is not signed with a certificate. Allow it in System Settings, below Privacy & Security, with "Open Anyway".
- **Debian and Ubuntu:** install the `.deb` with `sudo apt install ./<file>`.
- **Other Linux:** make the `.AppImage` executable with `chmod +x <file>`, then start it.

Releases are prepared but switched off: see [the draft workflow](.github/drafts/release.yml).

<!-- #endregion tauri -->

## Working with agents

```bash
mask agent claude
```

This runs an agent in a sandbox, on macOS and Linux. It can edit the project, run its tests, install packages and read documentation. It cannot reach other websites, read your SSH keys, use the logins that Git, `gh` and npm saved, or see secrets that [.env.schema](.env.schema) describes. So it has nothing to push or publish with. Any agent works: `mask agent codex`, `mask agent opencode`, `mask agent pi`. Install the agent yourself first.

- [fence.jsonc](fence.jsonc) holds the limits. Add websites there.
- `mask sandbox` checks that it works on your computer. On Ubuntu 24.04 and later, AppArmor may first need [permission for it](https://github.com/fencesandbox/fence/blob/main/docs/troubleshooting.md).
- `mask env` says which environment variables are missing or wrong. Put your values in `.env.local`.

What it does not cover: an agent can read most other files in your home folder, and environment variables that `.env.schema` does not mention. A token there, or in the address of a Git remote, still works. The code it writes also runs without limits once you run it yourself, so look at the changes first.

<!-- #region template -->

## What is included

- **One set of commands:** Mask runs every task, for the frontend, Rust or both. mise pins the tools and sets up a new computer.
- **Rust:** Clippy with `pedantic`, `nursery`, `cargo` and selected `restriction` lints, cargo-nextest, and cargo-deny for vulnerabilities and licences.
- **Web:** Vite+ for building, testing, formatting, strict type-aware linting and commit hooks. Svelte 5, TypeScript 7, Tailwind 4, the shadcn-svelte registry without any components, and Effect 4 with its own diagnostics.
- **Same app everywhere:** one Rust core, through Tauri on the desktop and as WebAssembly on the web. Storage, HTTP and notifications are services with an implementation for each. One contract tests both.
- **Agents in a sandbox:** [fence](https://fencesandbox.com) limits files and websites for any agent. [varlock](https://varlock.dev) keeps secrets away from them, and generates types for Rust and TypeScript from one schema.
- **Architecture as rules:** Fallow finds unused code, copies and forbidden imports in the frontend. cargo-deny and cargo-shear do the same for crates. [AGENTS.md](AGENTS.md) explains when to use a type, a rule or a test.
- **Proof before tests:** archgate looks for flags that contradict each other and for order that only a comment explains, in Rust, TypeScript and Svelte. For what types cannot express, `mask prove` checks proofs with Kani, which hold for every input. It is optional, and CI only installs it once there is a proof.
- **Documentation that keeps up:** each change is a prototype, a feature or a repair, with just the documents that it needs. OpenSpec turns them into specs, and archgate checks them. [docs/README.md](docs/README.md) explains how.
- **The running app reports back:** `mask logs` shows errors from the page, Rust and the build in one place, and `mask slow` says how long each operation took and how often it failed. Slow interactions and SQL are logged too, and a profiling build works with samply. `pnpm dev` runs the app without writing any of it down.
- **More when you ask for it:** `mask inspect` lets an agent see and click in the real desktop app, `mask browser` finds what makes a page slow, and `mask review` comments on a Svelte component. None of them is installed until its first use.
- **No drift:** the TypeScript types come from the Rust types, with tauri-specta for the desktop and tsify for the web. SQL is checked against the migrations while compiling. Clippy keeps anything browsers lack out of the core.
- **Tests at every level:** cargo-nextest for Rust, Vitest for components in a real browser, Playwright for the web app without Tauri, and WebDriver for the real desktop app. Property tests try random actions, text and storage operations, and snapshots show what each state of a component looks like to a screen reader. CI also compiles the app for macOS and Windows, builds it for Linux and macOS, and starts it there.

`tauri-specta` and `specta` are release candidates, so their versions are pinned exactly.

<!-- #endregion template -->
