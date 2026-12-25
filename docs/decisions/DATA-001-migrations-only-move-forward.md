---
id: DATA-001
title: Migrations only move forward
domain: data
rules: true
files: ["**/migrations/**"]
---

## Context

A migration runs once on each computer that has the app, and the database remembers which ones ran. Changing one that already ran does nothing there, or stops the app: sqlx compares checksums, and refuses to open the database. Tests do not notice, because they always start with an empty one.

## Decision

A migration that is on `main` is never changed, renamed or removed. To correct it, add another one. Until it is merged, change it freely. Removing the whole folder is fine, since that removes the database.

## Instead of

- **Editing the last migration until the next release.** It keeps the folder short. But nothing in the repository says what was released, and everyone who runs `main` would have to delete their data.
- **Migrations that can be undone.** They are rarely tried, and cannot bring back what was deleted.

## Consequences

- The folder grows. To replace old migrations with a single one, supersede this decision, once no installation needs them.
- This works for every tool that keeps its migrations in a folder called `migrations`, in any language.
- The check compares with `main`, so it needs the history. It finds nothing in a shallow clone.

## Enforced by

- `docs/decisions/DATA-001-migrations-only-move-forward.rules.ts` compares migrations with those on `main`.
