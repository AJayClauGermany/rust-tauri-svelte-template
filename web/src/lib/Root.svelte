<!-- Gives a component the platform it runs on. The app starts with it, and so does each test. -->
<script lang="ts">
  import { ManagedRuntime } from "effect";
  import type { Component } from "svelte";

  import "../app.css";
  import type { PlatformLayer } from "./platform/platform.ts";
  import { setRuntime } from "./runtime.ts";

  interface Props {
    readonly component: Component;
    readonly platform: PlatformLayer;
  }

  const { component: Content, platform }: Props = $props();

  // svelte-ignore state_referenced_locally (the platform never changes while the app runs)
  setRuntime(ManagedRuntime.make(platform));
</script>

<Content />
