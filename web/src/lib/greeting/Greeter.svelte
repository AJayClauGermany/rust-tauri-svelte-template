<script lang="ts">
  import { Effect, Match } from "effect";

  import { Backend, type GreetError } from "../backend/index.ts";
  import { getRuntime } from "../runtime.ts";

  type State =
    | { readonly status: "idle" }
    | { readonly status: "greeted"; readonly message: string }
    | { readonly status: "failed"; readonly message: string };

  const describe = Match.typeTags<GreetError>()({
    EmptyName: () => "Please enter a name.",
    NameTooLong: ({ max }) => `Names can be at most ${max} characters long.`,
  });

  const runtime = getRuntime();

  let name = $state("");
  let current = $state.raw<State>({ status: "idle" });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    current = await runtime.runPromise(
      Backend.use((backend) => backend.greet(name)).pipe(
        Effect.match({
          onSuccess: ({ message }): State => ({ status: "greeted", message }),
          onFailure: (error): State => ({ status: "failed", message: describe(error) }),
        }),
      ),
    );
  }
</script>

<form onsubmit={submit}>
  <label>
    Name
    <input bind:value={name} autocomplete="off" />
  </label>
  <button type="submit">Greet</button>
</form>

{#if current.status === "greeted"}
  <p role="status">{current.message}</p>
{:else if current.status === "failed"}
  <p role="alert">{current.message}</p>
{/if}
