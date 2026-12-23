# Proposal

## Why

Agents run with everything their user can do: every file, every website and every secret in the shell. Which environment variables the project needs is written down nowhere, so neither people nor agents can tell what is missing.

## What Changes

- `mask agent <command>` runs any agent in a sandbox, on macOS and Linux, that can still read documentation, install packages and run the tests.
- `.env.schema` describes every environment variable once. Rust and TypeScript types are generated from it.
- `mask env` says which values are missing or wrong. `mask dev`, `mask cli` and `mask tui` refuse to start until they are right.
- An agent can use a secret without seeing it, if the schema names the domain it belongs to.

## Left out

- Windows, for which fence has no version. WSL is Linux.
- Reading only listed folders. fence offers it, but every way of installing Node.js or Rust would need an exception.
- Installing agents.
- Connections to documentation servers over MCP. Plain websites work with every agent.

## Question

Can one configuration serve every agent on both systems, without an agent being able to change it or to get out through a file that is used outside later?

## Capabilities

None. The app behaves as before.
