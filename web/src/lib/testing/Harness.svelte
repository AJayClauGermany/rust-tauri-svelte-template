<script lang="ts">
  import { ManagedRuntime } from "effect";
  import type { Component } from "svelte";

  import type { PlatformLayer } from "../platform/platform.ts";
  import { setRuntime } from "../runtime.ts";

  interface Props {
    readonly component: Component;
    readonly platform: PlatformLayer;
  }

  const { component: Subject, platform }: Props = $props();

  // svelte-ignore state_referenced_locally (a test never swaps its platform)
  setRuntime(ManagedRuntime.make(platform));
</script>

<Subject />
