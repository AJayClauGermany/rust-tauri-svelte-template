# Tasks

## 1. The baseline

- [x] 1.1 Pass errors and warnings of the page on to the terminal, also those from Effect. A test fails without it, since the missing warning was a bug.
- [x] 1.2 Add `mask logs`. A run of `mask dev` shows an error, a warning and how it ended, and hides a secret.
- [x] 1.3 Add `mask slow`. After using the app in a browser and on the desktop, it lists the calls and the one that failed.

## 2. Optional tools

- [x] 2.1 Add the `inspect` feature and `mask inspect`. It clicks a button in the desktop app, which only listens on this computer. A release with the feature does not compile.
- [x] 2.2 Add `mask browser` and `mask review`. Both run without changing `package.json` dependencies.

## 3. The rest of the template

- [x] 3.1 Keep in each half only the commands that work there. The checks pass after `mask eject rust` and `mask eject web`.
- [x] 3.2 Explain it in README.md and AGENTS.md.
