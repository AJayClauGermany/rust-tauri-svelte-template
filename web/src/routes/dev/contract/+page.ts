import { error } from "@sveltejs/kit";

import type { PageLoad } from "./$types";

export const load: PageLoad = async () => {
  if (!import.meta.env.DEV) {
    error(404);
  }
  const { contract } = await import("#lib/platform/contract.ts");
  return { contract };
};
