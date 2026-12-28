<!-- Runs the platform contract wherever the app is running. Development only. -->
<script lang="ts">
  import { Cause, Effect, Exit } from "effect";
  import { onMount } from "svelte";

  import { contract } from "../platform/contract.ts";
  import { getRuntime } from "../runtime.ts";

  const runtime = getRuntime();

  interface Result {
    readonly name: string;
    readonly problem: string | undefined;
  }

  let results = $state.raw<readonly Result[]>([]);

  // Not while rendering, which may not change any state.
  onMount(async () => {
    const finished: Result[] = [];
    for (const [name, check] of Object.entries(contract)) {
      // One at a time: the checks share storage.
      // oxlint-disable-next-line no-await-in-loop
      const exit = await runtime.runPromiseExit(check.pipe(Effect.timeout("10 seconds")));
      finished.push({ name, problem: Exit.isFailure(exit) ? Cause.pretty(exit.cause) : undefined });
    }
    results = finished;
  });
</script>

<main class="mx-auto max-w-2xl p-8">
  <h1 class="mb-6 text-3xl font-semibold tracking-tight">Platform contract</h1>
  {#if results.length === 0}
    <p>Running…</p>
  {:else}
    <ul data-testid="results" class="space-y-2">
      {#each results as { name, problem } (name)}
        <li>
          {problem === undefined ? "ok" : "FAILED"}: {name}
          {#if problem !== undefined}
            <pre class="text-destructive text-sm whitespace-pre-wrap">{problem}</pre>
          {/if}
        </li>
      {/each}
    </ul>
  {/if}
</main>
