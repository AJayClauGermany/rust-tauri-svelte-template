<script lang="ts">
  import { Effect, Match } from "effect";
  import { KeyValueStore } from "effect/persistence";
  import { onMount } from "svelte";

  import { Backend, type GreetError } from "../platform/backend.ts";
  import { Notifications } from "../platform/notifications.ts";
  import { getRuntime } from "../runtime.ts";

  type State =
    | { readonly status: "idle" | "pending" }
    | { readonly status: "failed"; readonly message: string }
    | { readonly status: "greeted"; readonly message: string; readonly isBlocked: boolean };

  const NAME_KEY = "greeter.name";

  const describe = Match.typeTags<GreetError>()({
    EmptyName: () => "Please enter a name.",
    NameTooLong: ({ max }) => `Names can be at most ${max} characters long.`,
  });

  const runtime = getRuntime();

  let name = $state("");
  let current = $state.raw<State>({ status: "idle" });

  // Remembering the name is a convenience, so storage problems are logged and otherwise ignored.
  const recallName = KeyValueStore.KeyValueStore.use((store) => store.get(NAME_KEY)).pipe(
    Effect.catch((error) => Effect.logWarning(error).pipe(Effect.as(undefined))),
  );
  const rememberName = (value: string) =>
    KeyValueStore.KeyValueStore.use((store) => store.set(NAME_KEY, value)).pipe(
      Effect.catch((error) => Effect.logWarning(error)),
    );

  onMount(async () => {
    const recalled = await runtime.runPromise(recallName);
    if (name === "" && recalled !== undefined) {
      name = recalled;
    }
  });

  async function submit(event: SubmitEvent) {
    event.preventDefault();
    current = { status: "pending" };
    current = await runtime.runPromise(
      Backend.use((backend) => backend.greet(name)).pipe(
        Effect.tap(() => rememberName(name)),
        Effect.match({
          onSuccess: ({ message }): State => ({ status: "greeted", message, isBlocked: false }),
          onFailure: (error): State => ({ status: "failed", message: describe(error) }),
        }),
        // A bug, which must not leave the form waiting forever.
        Effect.catchDefect((defect) =>
          Effect.logError(defect).pipe(
            Effect.as<State>({
              status: "failed",
              message: "Something went wrong. Please try again.",
            }),
          ),
        ),
      ),
    );
  }

  async function notify() {
    const greeted = current;
    if (greeted.status !== "greeted") {
      return;
    }
    const isBlocked = await runtime.runPromise(
      Notifications.use((notifications) =>
        notifications.send({ title: "App", body: greeted.message }),
      ).pipe(Effect.match({ onSuccess: () => false, onFailure: () => true })),
    );
    // Someone else may have been greeted while the browser asked for permission.
    if (current === greeted) {
      current = { ...greeted, isBlocked };
    }
  }

  const button =
    "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring/50 h-9 rounded-md px-4 text-sm font-medium outline-none focus-visible:ring-3 disabled:opacity-50";
</script>

<form onsubmit={submit} class="flex items-end gap-2">
  <label class="grid flex-1 gap-2 text-sm font-medium">
    Name
    <input
      bind:value={name}
      autocomplete="off"
      class="border-input focus-visible:border-ring focus-visible:ring-ring/50 h-9 rounded-md border bg-transparent px-3 text-base font-normal outline-none focus-visible:ring-3"
    />
  </label>
  <button type="submit" disabled={current.status === "pending"} class={button}>Greet</button>
</form>

{#if current.status === "greeted"}
  <div class="mt-6 flex items-center justify-between gap-4">
    <p role="status" class="min-w-0 wrap-break-word">{current.message}</p>
    <button type="button" onclick={notify} class={[button, "shrink-0"]}> Notify me </button>
  </div>
  {#if current.isBlocked}
    <p role="alert" class="text-muted-foreground mt-2 text-sm">Notifications are blocked.</p>
  {/if}
{:else if current.status === "failed"}
  <p role="alert" class="text-destructive mt-6">{current.message}</p>
{/if}
