# Retrospective

## Cause

- `submit` handled only the errors that types describe. A crash ended the Effect with a defect, and nothing changed the state from "pending" again.
- "Blocked" was a flag next to the state, not part of it, so a new greeting did not reset it.
- JavaScript text can contain half an emoji. WebAssembly replaces it without saying so, but Tauri sends JSON, which Rust then rejects.

## Why nothing caught it

- Each test looked at one situation from the start. The flag only goes wrong after several actions.
- No scenario had a backend that crashes.
- The contract sent three names, all of them valid text.
- AGENTS.md recommended `it.prop`, but the linter rejected it, and nothing used it.

## What we changed

- "Blocked" now belongs to the greeting, so the old combination cannot be written.
- A test does random things to the form, and compares it with what should be there. Snapshots show each scenario as a screen reader finds it.
- The contract sends random text to Rust and to storage, on every platform.
- The two kinds of storage had the same gap: their contract had one fixed order of steps. It now does random steps to a store and to a map. Four mistakes were made on purpose, and it found each of them every time. The old contract missed three.
- The linter accepts property tests, and AGENTS.md and GEN-006 say when to use them and snapshots.

Left out: random keys in the terminal interface found nothing, and random names are weaker than the test that tries every character.

## Specs and decisions

Corrected. The spec said nothing about crashes or notifications.
