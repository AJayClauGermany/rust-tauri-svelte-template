<script lang="ts">
  import { ManagedRuntime } from "effect";

  import "../app.css";
  import { BackendLive } from "#lib/backend/index.ts";
  import { setRuntime } from "#lib/runtime.ts";

  import type { LayoutProps } from "./$types";

  const { children }: LayoutProps = $props();

  setRuntime(ManagedRuntime.make(BackendLive));
</script>

{@render children()}
