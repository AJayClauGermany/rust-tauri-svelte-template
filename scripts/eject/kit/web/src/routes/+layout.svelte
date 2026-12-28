<script lang="ts">
  import { ManagedRuntime } from "effect";

  import "../app.css";
  import { setRuntime } from "#lib/runtime.ts";

  import type { LayoutProps } from "./$types";

  const { children, data }: LayoutProps = $props();

  // svelte-ignore state_referenced_locally (the platform never changes while the app runs)
  setRuntime(ManagedRuntime.make(data.platform));
</script>

{@render children()}
