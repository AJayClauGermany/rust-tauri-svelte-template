---
id: GEN-005
title: States and their order are types
domain: general
rules: true
files: ["**/*.rs", "**/*.ts", "**/*.tsx", "**/*.svelte"]
---

## Context

Two flags that exclude each other, a field that only means something in one state, and a comment such as "call this first" have one thing in common: the compiler accepts the mistake. Each then needs checks, errors and tests, and a new caller has to know about them. Types remove the mistake together with its tests.

Linters check how code is written. Clippy counts flags, but no linter that we use notices that a type describes several states at once, or that an order exists only in a comment.

## Decision

What must not happen cannot be written. Which form that takes depends on when the state is known:

| The state is known                                     | Use                                                        |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| While writing the code: build, then connect, then send | Typestate: one type for each state, with only its methods  |
| While running: loading, failed, or read from a file    | One enum or tagged union, where each case has its own data |
| Never changes, but not every value is valid            | A type that only parsing can create, like `Name`           |

In Rust, a step takes `self` and returns the next type, so the old state is gone:

```rust
pub struct Draft(String);
pub struct Published(String);

impl Draft {
    pub fn publish(self) -> Published { Published(self.0) }
}
impl Published {
    pub fn link(&self) -> String { format!("/posts/{}", self.0) } // a draft has no link
}
```

If the states share most of their code, use one type with a marker: `Post<Draft>`, and `impl Post<Draft>` for what only a draft can do.

TypeScript does the same with one interface for each state:

```ts
interface Published {
  readonly link: string;
}
interface Draft {
  readonly publish: () => Published;
}
```

TypeScript cannot take the old value away, so `draft.publish()` can still be called twice. Make that harmless, or keep the current state in one tagged union and replace it. For something that has to be closed again, use `Effect.acquireRelease`, which knows the order.

Do not use typestate for what only shows at run time. A connection may drop at any moment, so "not connected" is then an ordinary error.

A finding is a question, not always a mistake. If the code is right, say why in the line above:

```rust
// archgate-ignore GEN-005/order-in-types the server may close the connection at any time
```

## Instead of

- **Only advice in AGENTS.md.** It was there already, and nothing noticed when it was not followed.
- **Clippy and the linter alone.** Clippy counts all flags, whatever they mean, and allows three. A rule of our own would need a nightly compiler for Rust, and a second version for TypeScript.
- **[ast-grep](https://ast-grep.github.io).** It understands the syntax of both languages, but is one more tool. Reconsider if reading text turns out to be too crude.

## Consequences

- One rule covers both languages, and finds nothing to do in a project without one of them. The two files of this decision can be copied to another repository as they are.
- The rules read text and look for certain words. They miss flags with unusual names, and types that a macro generates.
- Generated files are skipped, since their source is checked.
- Typestate adds types, and its values cannot be put in one list. For two states that nobody confuses, it is not worth it.

## Enforced by

- `docs/decisions/GEN-005-states-in-types.rules.ts` finds the signs of a state that is not in the types.
