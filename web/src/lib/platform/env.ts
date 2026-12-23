/**
 * Generated from .env.schema by Varlock for Effect 4. Do not edit by hand.
 */
import * as Config from "effect/Config"
import * as Effect from "effect/Effect"
import * as Redacted from "effect/Redacted"
import * as Schema from "effect/Schema"
import * as SchemaIssue from "effect/SchemaIssue"

function redactErrors<A>(config: Config.Config<A>, key: string): Config.Config<A> {
  return Config.orElse(config, () => {
    const error = new Schema.SchemaError(
      new SchemaIssue.Pointer([key], new SchemaIssue.InvalidValue({ message: "<redacted>" })),
    )
    // Config.fail is typed as Config<unknown> in this Effect release, but never succeeds.
    return Config.fail(error) as Config.Config<never>
  })
}


export const config = Config.all({
  /**
   * Which logs Rust shows, such as `debug` or `tauri::ipc=trace`.
   */
  "RUST_LOG": Config.option(Config.String("RUST_LOG")),
  /**
   * Raises GitHub's download limit when mise installs tools. Never reaches agents.
   * Docs: https://mise.jdx.dev/dev-tools/github-tokens.html
   */
  "GITHUB_TOKEN": redactErrors(Config.option(Config.map(Config.String("GITHUB_TOKEN"), Redacted.make)), "GITHUB_TOKEN"),
})

/** Loads environment values when executed, converting config failures to defects. */
export const generated = config.pipe(Effect.orDie)
