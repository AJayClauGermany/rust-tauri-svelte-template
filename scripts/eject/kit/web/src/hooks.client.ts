import type { ClientInit } from "@sveltejs/kit/hooks";

export const init: ClientInit = async () => {
  if (import.meta.env.DEV) {
    const { reportSlowInteractions } = await import("#lib/dev/slow-interactions.ts");
    reportSlowInteractions();
  }
};
