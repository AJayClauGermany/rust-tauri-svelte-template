import { mount } from "svelte";

import App from "./App.svelte";
import { PlatformLive } from "./lib/platform/index.ts";
import Root from "./lib/Root.svelte";

const start = async () => {
  if (!import.meta.env.DEV) {
    return { component: App, platform: PlatformLive };
  }
  const { withFeedback } = await import("./lib/dev/feedback.ts");
  const { reportSlowInteractions } = await import("./lib/dev/slow-interactions.ts");
  const { withScenarios } = await import("./lib/mocks/index.ts");
  reportSlowInteractions();
  const mocks = new URLSearchParams(location.search).getAll("mock");
  const platform = withFeedback(withScenarios(PlatformLive, mocks));

  if (location.pathname !== "/dev/contract") {
    return { component: App, platform };
  }
  const { default: Contract } = await import("./lib/dev/Contract.svelte");
  return { component: Contract, platform };
};

mount(Root, { target: document.body, props: await start() });
