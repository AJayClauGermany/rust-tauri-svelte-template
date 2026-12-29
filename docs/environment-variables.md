# Environment variables

`.env.schema` lists every variable, with its type, and is the only place to add one. Never write a value of a secret there, or anywhere else in the repository.

1. Add it to `.env.schema` with a comment that says what it is for. It is a required secret unless marked `@public` or `@optional`. Give it a [type](https://varlock.dev/reference/data-types/), such as `@type=url` or `@type=enum(a, b)`.
2. Run `mask bindings` to generate the types: `crates/env` for Rust, and `platform/env.ts` for TypeScript, where secrets are `Redacted`. `mask check` fails if that was forgotten.
3. People put their values in `.env.local`. `mask env` says which are missing or wrong. Commands that run the app check first, then pass the values on.

What to know:

- Rust gets an enum as a `String`. Parse it into a Rust enum where it enters.
- An app that people install has no environment variables, and cannot keep a secret. The browser only sees variables whose names start with `VITE_`, as they were when it was built.
- An agent can use a secret without seeing it if the schema says where it belongs, such as `@proxy(domain="api.example.com")`. The agent gets a placeholder, and varlock replaces it on the way to that domain. Every required value must be set for this. It has no effect for domains that `fence.jsonc` or its template already allow, such as `api.github.com`.
