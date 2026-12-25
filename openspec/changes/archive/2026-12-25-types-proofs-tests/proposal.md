# Proposal

## Why

AGENTS.md says to prefer types over tests, but nothing notices when code does otherwise. Between types and tests there is also a step missing: logic that no type can express, but that could be proven for every input.

## What Changes

- `mask check docs` finds states that are not in the types: flags that exclude each other, fields that only one state has, order that only a comment or an error explains, and ways around a parser. It reads Rust, TypeScript and Svelte.
- `mask prove` checks proofs in the core. It is optional, and nothing else needs it.
- Two more rules that suit any project: exceptions to a rule say why, and merged migrations stay as they are.
- Each rule belongs to one decision, and both files can be copied to a project with only Rust or only TypeScript.

## Left out

- Proofs about TypeScript. The browser runs the Rust core, so proofs there cover it too.
- An example of typestate or of a Kani proof in the code. The example feature needs neither, and a contrived one would be copied.
- Rewriting existing code. The rules found nothing about states in it.

## Question

Can rules that only read text find missing types in both languages without being wrong so often that people switch them off? And can Kani prove something useful about a normal core, in a reasonable time?

## Capabilities

None. The app behaves as before.
