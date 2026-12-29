---
id: GEN-006
title: Prove for every input what types cannot express
domain: general
rules: true
files: ["**/*.rs"]
---

## Context

Types remove a mistake completely, see GEN-005. Some mistakes cannot be removed that way: a sum that overflows, an index past the end, a loop that stops too early. A test only shows that its examples work. A proof shows that every input works, but the input can still be wrong, so the code has to handle it and the proof has to say what it covers.

Proofs can be slow, and tools for them are large. Most projects need none.

## Decision

A proof is the step between a type or rule and a unit test. Use the first that fits:

1. **Try every value.** If there are few enough, a plain test with a loop is a proof, in any language and without a tool. All 1.1 million characters take a second.
2. **Kani**, for Rust that calculates: numbers, indices, limits and steps between states. It tries every value of a type at once, and also finds overflows and panics. `mask prove` runs it.
3. **A property test**, where neither is possible, such as for text and in TypeScript. It tries random inputs and shrinks what fails. That is a better test, not a proof. TypeScript has `it.prop` from `@effect/vitest`, and Rust has `proptest`.

What needs a proof belongs in the Rust core if there is one. The browser and the desktop then run the code that was proven.

```rust
#[cfg(kani)]
mod proofs {
    use super::*;

    /// Covers every pair of numbers.
    #[kani::proof]
    fn the_middle_is_between() {
        let (low, high): (u32, u32) = (kani::any(), kani::any());
        kani::assume(low <= high);
        kani::cover!(); // fails nothing, but shows that the assumption is possible
        let middle = middle(low, high);
        assert!(low <= middle && middle <= high);
    }
}
```

Kani follows a loop step by step, and never finishes if nothing limits it. Either limit the input, and say so after "Covers", or give the loop an invariant: something that is true before and after each step. The proof then holds for any number of steps:

```rust
#[cfg_attr(kani, kani::loop_invariant(pages <= items && left <= items - pages))]
while left > 0 {
```

This needs `#![cfg_attr(kani, feature(stmt_expr_attributes, proc_macro_hygiene))]` at the top of the crate.

Every proof says what it covers. What it leaves out is still open, and needs a test or a check.

It is off until someone writes the first proof. `mask check` and `mask test` never run it. CI installs Kani only if there is a proof.

## Instead of

- **[Verus](https://verus-lang.github.io/verus/) and [Creusot](https://creusot.rs).** They prove more, also about collections of any size. They ask for a specification of everything that the code calls. Kani works on code as it is. Reconsider for a project whose core is an algorithm or a protocol.
- **[LemmaScript](https://lemmascript.org), for proofs about TypeScript.** It calls itself a preview, and needs Dafny or Lean. It was not tried here. Reconsider for a project without Rust once it is stable.
- **[quickcheck](https://docs.rs/quickcheck), for property tests in Rust.** It has one way to make values of each type. `proptest` describes them where they are needed, such as keys that often collide. [blessed.rs](https://blessed.rs/crates) recommends neither.
- **Running proofs in `mask check`.** One slow proof would make every check slow.

## Consequences

- A proof replaces the tests of what it covers, so delete those.
- A property test works best with a simple model: do the same random steps to the code and to something obviously right, such as a map, and compare them after each step.
- A snapshot is no proof. It is for the few states that a person should look at.
- Random inputs miss what they rarely reach. Trying every character finds a space that is not trimmed, and random text hardly ever does.
- Text is a bad fit for Kani. Proving that `Name` handles one single character took 35 seconds, and two characters did not finish. Trying all characters in a test took less than one.
- Kani brings its own compiler and takes about 500 MB. It can only build this workspace if its compiler is as new as `rust-version`.
- A proof that has not finished after five minutes fails. Make its input smaller, or add an invariant.
- Loop invariants are experimental in Kani.

## Enforced by

- `docs/decisions/GEN-006-proofs-before-tests.rules.ts` checks that proofs say what they cover, and do not assume the impossible.
