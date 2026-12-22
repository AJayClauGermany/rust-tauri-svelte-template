<script lang="ts">
  import { ManagedRuntime } from "effect";
  import type { Component } from "svelte";

  import { type AppLayer, setRuntime } from "../runtime.ts";

  interface Props {
    readonly component: Component;
    readonly layer: AppLayer;
  }

  const { component: Subject, layer }: Props = $props();

  // svelte-ignore state_referenced_locally (a test never swaps its layer)
  setRuntime(ManagedRuntime.make(layer));
</script>

<Subject />
