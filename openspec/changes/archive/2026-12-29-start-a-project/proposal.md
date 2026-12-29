# Proposal

## Why

[FreeTube Profile Manager](https://github.com/AJayClauGermany/freetube-profile-manager/pull/1) is the second app made from this template. Turning the template into an app took longer than it should. The example is in some 20 files, `mask eject` and its workflow stayed behind, the icon was never replaced, and the draft for releases makes apps that Macs with Apple silicon refuse to open. `AGENTS.md` was too long to be read with care, and one of its rules left out the test that mattered most.

## What Changes

- `mask init` turns the template into a project: its names, the names of its programs and its icon. The example, `mask eject`, and what is only about the template go away. What is left passes every check.
- In a project that was made from the template, `mask check` and CI fail until that has happened.
- `mask eject desktop` leaves out what makes the app installable from a browser.
- CI builds the app for Linux and macOS, starts it, and offers it for download. Builds for macOS are signed without a certificate, or Macs with Apple silicon refuse to open them.
- The app shows its version. This is the smallest thing that goes through Rust, so it stays when the example goes.
- `AGENTS.md` is half as long. What is only needed now and then has its own page.
- A test from end to end is also right for what no other test reaches, such as writing to files of another program.
- `mask check` finds links to files or headings that do not exist, and `mask change finish` keeps the links of a change working.
- `CHANGELOG.md` says what projects that already exist should take over.
- `mask icons` makes every icon from one file, also those of the web app.
- **BREAKING** for whoever copies from it: `crates/desktop/icon.svg` is gone, `web/static/icons/icon.svg` is the only one.

## Left out

- Updating a project automatically. Projects change the same files as the template, so someone has to look at each fix.
- Renaming the crates. `app-core` and the others are never seen by the people who use the app.
- Choosing a shape in `mask init`. `mask eject` stays a step of its own, so that each can be looked at and undone.
- Signing with a certificate. It needs accounts at Apple and Microsoft. The draft for releases says where to start.
- Builds for Windows in every pull request. The draft for releases has them.

## Question

Earlier, removing the example was [left out](../../archive/2026-12-28-three-shapes/proposal.md), because an app without any feature does not pass the checks for unused code. Is there something so small that every app can keep it, but that still keeps the way to Rust in use, in every shape?

## Capabilities

- `about` is new.
