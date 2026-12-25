# Tasks

## 1. Rules for both languages

- [x] 1.1 Add GEN-005 and its rules. Each fails for a file written to break it, and passes for the existing code.
- [x] 1.2 Add GEN-007 and its rule, and add the two missing reasons. The rule failed before, and passes now.
- [x] 1.3 Add DATA-001 and its rule. It fails for a migration that was changed, removed or renamed.

## 2. Proofs

- [x] 2.1 Add `cargo prove`, `mask prove` and the job in the Rust workflow. A right proof passes, a wrong one fails.
- [x] 2.2 Add GEN-006 and its rules. They fail for a proof that does not say what it covers, and for one with an unchecked assumption.
- [x] 2.3 Try every character for `Name` instead of examples. The tests pass.

## 3. The rest of the template

- [x] 3.1 Keep the rules in each half after `mask eject`, and `mask prove` only with Rust. The checks pass there too.
- [x] 3.2 Explain it in README.md, AGENTS.md and docs/README.md.
