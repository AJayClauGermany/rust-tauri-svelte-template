# Commands

One command for each task, whether it needs pnpm, Cargo or both. [Mask](https://github.com/jacobdeichert/mask) reads this file: a heading is a command, and the code below it is what runs. Run `mask --help` for a list, from the root of the repository.

Some commands take a part, such as `mask check web`. Without one, they cover everything, except that `mask dev` uses the browser.

These commands only call others. Anything longer than a few lines belongs in `scripts/`, and anything the frontend or Rust needs on its own in `package.json` or `.cargo/config.toml`, so that it also works without Mask. Mask only finds this file from the root of the repository, and takes a fixed number of arguments, so call pnpm or Cargo directly to pass others.

## setup

> Install or update the tools, system libraries and packages

What it installs is listed in `mise.toml`. Safe to repeat, for example after pulling changes.

```bash
mise bootstrap
```

## dev

> Run the app in a browser, at http://localhost:5173

`mask logs` and `mask slow` say what happened in it, also from another terminal. `pnpm dev` does the same without writing anything down.

```bash
node web/scripts/log.ts scripts/env.sh run pnpm dev
```

### dev desktop

> Run the desktop app

**OPTIONS**

- sqlite
  - flags: --sqlite
  - desc: Store data in SQLite instead of a JSON file
- inspect
  - flags: --inspect
  - desc: Let `mask inspect`, and any other program on this computer, see and control the app

```bash
node web/scripts/log.ts scripts/env.sh run pnpm desktop \
  ${sqlite:+--features sqlite} ${inspect:+--features inspect}
```

## logs

> Show what the running app, or the last one, printed. Includes errors on the page

The whole log is in `.logs/dev.log`.

```bash
tail -n 100 .logs/dev.log 2>/dev/null || echo "There is no log yet. Start the app with: mask dev"
```

## slow

> Say how long each operation of the running app took, and how often it failed

```bash
pnpm --silent slow
```

## inspect (command)

> See and control the desktop app, such as: mask inspect "webview-screenshot --file .logs/app.jpg"

Optional. Needs `mask dev desktop --inspect`, and `mask inspect "driver-session start"` first. `mask inspect help` lists the commands. The first run downloads [the tool](https://github.com/hypothesi/mcp-server-tauri).

```bash
eval "pnpm --silent --package=@hypothesi/tauri-mcp-cli@0.13.3 dlx tauri-mcp $command"
```

## browser (command)

> Look into a page with Chrome's DevTools, such as: mask browser start

Optional. Records what makes a page slow, compares memory and shows requests. [docs/running-app.md](docs/running-app.md) has an example, and `mask browser help` lists the commands. The first run downloads [the tool](https://github.com/ChromeDevTools/chrome-devtools-mcp).

```bash
eval "pnpm --silent browser $command"
```

## review (file)

> Suggest improvements to a Svelte component, beyond what `mask check` finds

Optional. The first run downloads [the tool](https://svelte.dev/docs/ai/cli), which is made by the Svelte team.

```bash
pnpm --silent dlx @sveltejs/mcp@0.1.31 svelte-autofixer "$file"
```

## cli (arguments)

> Run the command-line interface, such as: mask cli about

Mask accepts no lists, so quote several words together.

```bash
eval "scripts/env.sh run cargo run --quiet -- $arguments"
```

<!-- #region example -->

## tui

> Run the terminal interface

```bash
scripts/env.sh run cargo tui
```

<!-- #endregion example -->

## env

> Say which environment variables are missing or wrong

`.env.schema` describes them. Your own values belong in `.env.local`.

```bash
scripts/env.sh show
```

## agent (command)

> Run an agent in the sandbox, such as: mask agent "claude --resume"

`fence.jsonc` says what it may do. Works with any agent or command.

```bash
eval "scripts/agent.sh $command"
```

## sandbox

> Check that the sandbox for agents works on this computer

```bash
scripts/agent.sh --check
```

## fix

> Format everything and fix what can be fixed automatically

```bash
pnpm fix
```

## check

> Check formatting, lints, types, architecture and dependencies

```bash
scripts/init.sh check && # #template
pnpm check && scripts/env.sh check
```

### check web

> Check the frontend. Does not need Tauri

```bash
pnpm exec vp check && pnpm structure && pnpm --filter web check
```

### check rust

> Check the Rust code that does not need Tauri

```bash
cargo fmt --check && cargo lint && cargo lint-wasm && cargo shear && cargo deny check
```

### check docs

> Check the specs, changes and decisions

```bash
scripts/docs.sh check
```

## test

> Run all tests except the end-to-end tests

```bash
pnpm test
```

### test web

> Test the frontend

```bash
pnpm --filter web test
```

### test rust

> Test the Rust code that does not need Tauri

```bash
cargo nextest run --all-features && cargo test --doc
```

## e2e

> Run the end-to-end tests, in a browser and in the desktop app

```bash
mask e2e web && mask e2e desktop
```

### e2e web

> Run the end-to-end tests in a browser

```bash
pnpm e2e
```

### e2e desktop

> Run the end-to-end tests in the desktop app. Linux only, skipped elsewhere

Needs `webkitgtk-webdriver`, called `webkit2gtk-driver` before Ubuntu 26.04. Without a display, it also needs `xvfb`. `WEBKIT_DRIVER` says where the driver is, if not in `/usr/bin`.

```bash
if [[ "$(uname)" == Linux && -z "${DISPLAY:-}${WAYLAND_DISPLAY:-}" ]]; then
  xvfb-run -a pnpm e2e:desktop
else
  pnpm e2e:desktop
fi
```

## build

> Build the web app and the desktop app for release

```bash
pnpm build
```

<!-- #region installable -->

### build web

> Build the web app, into web/build

```bash
pnpm --filter web build
```

<!-- #endregion installable -->

### build desktop

> Build the desktop app and its installers, into target/release/bundle

```bash
pnpm --filter desktop build
```

### build cli

> Build the command-line interface, into target/release

```bash
cargo build --release --package app-cli
```

## look [page] [button]

> Save screenshots of a page to web/.screenshots, after clicking a button

```bash
pnpm look "${page:-/}" ${button:+"$button"}
```

## bindings

> Regenerate the types after changing Rust types, commands or .env.schema

```bash
pnpm bindings && scripts/env.sh generate
```

## sql

> Check the SQL after changing a query or a migration, and save the result

The first run compiles sqlx-cli.

**OPTIONS**

- check
  - flags: --check
  - desc: Fail if the saved result is out of date, instead of updating it

```bash
mise exec "cargo:sqlx-cli[default-features=false,features=sqlite]@0.9.1" -- \
  scripts/sql.sh ${check:+--check}
```

## mutants

> Find mistakes in the core that no test would catch

The first run compiles cargo-mutants.

```bash
mise exec cargo:cargo-mutants@27.1.0 -- cargo mutants --package app-core
```

## prove

> Check the proofs in the core, which hold for every input they cover

Optional, and does nothing until there is a proof. [GEN-006](docs/decisions/GEN-006-proofs-before-tests.md) shows how to write one. The first run compiles Kani, and downloads its compiler. `.github/workflows/rust.yml` has the same version.

```bash
mise exec cargo:kani-verifier@0.69.0 -- cargo prove
```

## change

> Document a change, from the idea to the finished specs

[docs/README.md](docs/README.md) explains the levels: `prototype`, `feature` and `repair`.

### change new (level) (name)

> Start a change, such as: mask change new feature dark-mode

```bash
scripts/docs.sh new "$level" "$name"
```

### change next (name)

> Say what to do next: which document to write and how, or which tasks are open

```bash
scripts/docs.sh next "$name"
```

### change promote (name)

> Turn a prototype into a feature, to build on it

```bash
scripts/docs.sh promote "$name"
```

### change finish (name)

> Check a change, merge its specs into openspec/specs and move it to the archive

```bash
scripts/docs.sh finish "$name"
```

## decide (domain) (title)

> Record a decision, such as: mask decide architecture "Sync through a server"

The domains are `architecture`, `backend`, `frontend`, `data` and `general`.

```bash
scripts/docs.sh decide "$domain" "$title"
```

## icons

> Regenerate all icons from web/static/icons/icon.svg

```bash
pnpm icons
```

<!-- #region template -->

## init (name)

> Turn the template into a project, such as: mask init "My Notes" --identifier org.example.my-notes

Sets the names and the icon, and removes the example. If you want another shape, `mask eject` comes first. Needs a clean working tree, so `git restore .` undoes it.

**OPTIONS**

- identifier
  - flags: --identifier
  - type: string
  - desc: Where the desktop app keeps its data. Nobody else may have it, and changing it later loses the data
- icon
  - flags: --icon
  - type: string
  - desc: A square SVG. Without one, the icon of the template gets another colour

```bash
scripts/init.sh "$name" "${identifier:-}" "${icon:-}"
```

## eject

> Reduce the template to another shape

Needs a clean working tree, so `git restore .` undoes it. Commands that the shape does not need are removed, and the rest keep working.

### eject desktop

> Keep the desktop app, without what makes it installable from a browser

```bash
scripts/eject.sh desktop
```

### eject rust

> Keep only the Rust crates that do not need Tauri: the core, and interfaces to it

```bash
scripts/eject.sh rust
```

### eject web

> Keep only the frontend, with SvelteKit instead of Rust. A static site, unless told otherwise

**OPTIONS**

- server
  - flags: --server
  - desc: Use SvelteKit as the server too
- remote
  - flags: --remote
  - desc: Like --server, but call it through SvelteKit's experimental remote functions

```bash
if [[ -n "${remote:-}" ]]; then
  scripts/eject.sh web remote
else
  scripts/eject.sh web ${server:+server}
fi
```

<!-- #endregion template -->
