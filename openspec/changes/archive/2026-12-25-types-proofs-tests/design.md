# Design

## Approach

Each decision in `docs/decisions` has a rule file next to it. The rules get their files from `files` in the header, so a language that is not there costs nothing. archgate does not let rule files import each other, which also makes each one easy to copy.

`cargo prove` runs Kani on `crates/core`, and `mask prove` installs it first. A job in the Rust workflow looks for `kani::proof`, and only continues if it finds one.

## Tried

- **Can archgate read the syntax?** Not for Rust or Svelte, and for TypeScript only after the types were removed. So the rules read text.
- **Are the rules wrong too often?** They found no missing types in the existing code. In a copy, they found every mistake in files written for that, in Rust, TypeScript and Svelte, and accepted unions, independent flags, `NotFound` and `AlreadyExists`.
- **Do exceptions already say why?** Two in `web/src/lib/utils.ts` did not.
- **Can a changed migration be found?** Changed and removed ones were. A renamed one was not, because Git only reports the new name. `scripts/docs.sh` now tells Git to report both. `mask eject web` was reported too, although it removes the whole database, so the rule now accepts that.
- **Can Kani prove `Name`?** Not as it is: counting characters did not finish in 110 seconds. With another way to count, one character took 35 seconds and two did not finish. A plain test that tries all 1.1 million characters takes less than a second, so the core has that instead.
- **What is Kani good at?** Numbers. It found an overflow in `(a + b) / 2` in 0.06 seconds. With a loop invariant, it proved a loop for every `u64` in half a second. Without one, it did not finish.
- **Can a proof be worthless?** Yes. With an assumption that is never true, Kani reports success for anything. `kani::cover!()` shows it, so a rule asks for it.
- **Does `cargo prove` report correctly?** It passes without proofs and with a right one. It fails for a wrong one and for one that takes too long.
- **Does TypeScript have something similar?** `it.prop` from `@effect/vitest` is already installed. It found that a `clamp` fails when its limits are swapped, after three attempts.

LemmaScript, which proves TypeScript, was not tried. What the decision says about it comes from its documentation. The same goes for Verus and Creusot.

## Decisions

- States and their order are types: [GEN-005](../../../../docs/decisions/GEN-005-states-in-types.md).
- Prove for every input what types cannot express: [GEN-006](../../../../docs/decisions/GEN-006-proofs-before-tests.md).
- Exceptions to a rule say why: [GEN-007](../../../../docs/decisions/GEN-007-exceptions-say-why.md).
- Migrations only move forward: [DATA-001](../../../../docs/decisions/DATA-001-migrations-only-move-forward.md).
- GEN-002 wants archgate only where no other tool can check something. These rules respect that: Clippy and the linter keep what they already check.

## Risks

- **Words are not meaning.** A rule can be wrong about code that it has not seen yet. Every finding can be answered with a reason in the line above. If the same reason appears often, change the rule.
- **Nobody runs the proofs locally.** CI does as soon as there is one.
- **Kani falls behind Rust.** Its compiler is newer than ours today. If that changes, `cargo prove` refuses to build and says so.

## Open questions

None
