import { PlatformLive } from "#lib/platform/index.ts";

import type { LayoutLoad } from "./$types";

// Single-page app: everything renders on the client.
export const ssr = false;

export const load: LayoutLoad = async ({ url }) => {
  if (!import.meta.env.DEV) {
    return { platform: PlatformLive };
  }
  const { withFeedback } = await import("#lib/dev/feedback.ts");
  const { withScenarios } = await import("#lib/mocks/index.ts");
  return { platform: withFeedback(withScenarios(PlatformLive, url.searchParams.getAll("mock"))) };
};
