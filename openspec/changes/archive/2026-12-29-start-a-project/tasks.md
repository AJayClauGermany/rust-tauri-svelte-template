# Tasks

## 1. The smallest feature

- [x] 1.1 Add `about` in every part. The contract, the tests of the command line and a component test cover the examples in the specs.
- [x] 1.2 Mark the example. Without it, the checks for unused code pass in every shape.

## 2. From the template to a project

- [x] 2.1 Add `mask init`, and the check for projects that did not run it. The Template workflow runs it in every shape, then checks and tests the result.
- [x] 2.2 Add `mask eject desktop`, checked by the same workflow.
- [x] 2.3 Make every icon from one file, with `mask icons`.

## 3. Builds

- [x] 3.1 Build for Linux and macOS, sign without a certificate, and start what was built. The Builds workflow fails if the app stops.
- [x] 3.2 Run the Setup workflow only when the setup changes.

## 4. Documents

- [x] 4.1 Check links, with the rule `GEN-002/working-links`. It found the links that were missing while this change was written.
- [x] 4.2 Keep links working in `mask change finish`. Finishing this change proves it.
- [x] 4.3 Halve `AGENTS.md`, and explain when a test from end to end is right.
- [x] 4.4 Write `docs/template.md` and `CHANGELOG.md`.
