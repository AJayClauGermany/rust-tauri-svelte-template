# The template

How the template turns into a project, and what to look after when changing it. `mask init` removes this page.

## From the template to a project

1. `mask eject` reduces it to another [shape](../README.md#shapes). Without it, the project has all of them: the desktop, browsers, and a command line.
2. `mask init` gives it a name and an icon, and removes the example and everything that is only about the template.

Both only change files, and undo with `git restore .`. In a repository with another name than the template, `mask check` and the Template workflow fail until `mask init` has run.

## Parts of files

A comment marks what not every project needs. [`scripts/regions.sh`](../scripts/regions.sh) explains how, and removes these parts:

| Name          | What                                                    | Removed by                      |
| ------------- | ------------------------------------------------------- | ------------------------------- |
| `example`     | The feature that greets people                          | `mask init`                     |
| `template`    | What is only true of the template                       | `mask init`                     |
| `installable` | What installs the app from a browser, and works offline | `mask eject desktop` and `rust` |
| `tauri`       | What needs Tauri, or the core as WebAssembly            | `mask eject rust` and `web`     |
| `rust`        | What needs Rust                                         | `mask eject web`                |
| `web`         | What needs the frontend                                 | `mask eject rust`               |

Whole files and folders are listed in `scripts/init.sh` and `scripts/eject.sh`. The folders in `scripts/eject/` hold files that replace others: `desktop` for the desktop app, `kit` for every web project, and `static`, `server` or `remote` on top.

## What to look after

- **`about` stays.** It is the one call that goes through every part, so that a project without any feature passes the checks for unused code. Whatever the example needs beyond that is marked as `example`, also in `Cargo.toml` and in the tests.
- **Every shape.** A command, workflow or document that a shape does not need has to go when ejecting. The link check finds documents that point to something that is gone.
- **Try it in a copy.** The Template workflow does the same for every shape:

  ```bash
  git worktree add --detach ../try && cd ../try && pnpm install && mask init "Try" --identifier org.example.try
  ```

- **Tell projects that already exist.** They do not get changes by themselves. Whatever they should take over goes to the top of [CHANGELOG.md](../CHANGELOG.md): who needs it, and which files to copy.
