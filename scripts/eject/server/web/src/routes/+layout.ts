import { PlatformLive } from "#lib/platform/index.ts";

import type { LayoutLoad } from "./$types";

// Runs on the server for the first page, and in the browser from then on.
export const load: LayoutLoad = async ({ url }) => {
  if (!import.meta.env.DEV) {
    return { platform: PlatformLive };
  }
  const { withFeedback } = await import("#lib/dev/feedback.ts");
  const { withScenarios } = await import("#lib/mocks/index.ts");
  return { platform: withFeedback(withScenarios(PlatformLive, url.searchParams.getAll("mock"))) };
};
