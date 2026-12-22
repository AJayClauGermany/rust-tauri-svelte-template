<!-- Runs the platform contract wherever the app is running. Development only. -->
<script lang="ts">
  import { Cause, Effect, Exit } from "effect";

  import { getRuntime } from "#lib/runtime.ts";

  import type { PageProps } from "./$types";

  const { data }: PageProps = $props();
  const runtime = getRuntime();

  async function run() {
    const results = [];
    for (const [name, check] of Object.entries(data.contract)) {
      // One at a time: the checks share storage.
      // oxlint-disable-next-line no-await-in-loop
      const exit = await runtime.runPromiseExit(check.pipe(Effect.timeout("10 seconds")));
      results.push({ name, problem: Exit.isFailure(exit) ? Cause.pretty(exit.cause) : undefined });
    }
    return results;
  }
</script>

<main class="mx-auto max-w-2xl p-8">
  <h1 class="mb-6 text-3xl font-semibold tracking-tight">Platform contract</h1>
  {#await run()}
    <p>Running…</p>
  {:then results}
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
  {/await}
</main>
