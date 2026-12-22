import { PlatformLive } from "#lib/platform/index.ts";

import type { LayoutLoad } from "./$types";

// Single-page app: everything renders on the client.
export const ssr = false;

export const load: LayoutLoad = async ({ url }) => {
  const mocks = url.searchParams.getAll("mock");
  if (import.meta.env.DEV && mocks.length > 0) {
    const { withScenarios } = await import("#lib/mocks/index.ts");
    return { platform: withScenarios(PlatformLive, mocks) };
  }
  return { platform: PlatformLive };
};
