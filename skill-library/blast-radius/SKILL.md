---
name: blast-radius
description: Finds what a change could break elsewhere, and proves the fact that makes it safe. Use before merging a change that looks small but touches something shared.
license: MIT
metadata:
  adapted-from: https://github.com/cursor/plugins/tree/main/pstack (blast-radius)
---

# Blast radius

Anyone can list the callers. Look for what a search does not show, and prove your answer by running something.

1. **Say what changed**, including what the diff does not say: timing, order, errors, defaults.
2. **Find the one fact that makes it safe**, such as "nothing reads this key before it is written". If it holds, most risks are gone. Spend your time here.
3. **Look where a search stops:**
   - The other side of a boundary: the same type through Tauri and through WebAssembly, and `bindings.ts`.
   - Data that already exists: `localStorage`, the JSON file, SQLite after a migration. Can the new version read what the old one wrote?
   - The other platform. What works in a browser may differ in the desktop app's webview.
   - Features that are off by default: `sqlite` and `tui`.
   - The version of a library that is actually installed. Read its source.
4. **Prove the fact.** Reading the line is weak evidence. A test or a script that runs the real code and would fail if you were wrong is good. Seeing it in the running app is best.

Report the change, the fact with its proof or the word "unproven", the risks that remain with how to notice them, and what you checked and ruled out. Do not pad the list: a risk needs a way to happen.
