import { error } from "@sveltejs/kit";

import type { PageLoad } from "./$types";

export const load: PageLoad = async () => {
  if (!import.meta.env.DEV) {
    error(404);
  }
  const { default: Contract } = await import("#lib/dev/Contract.svelte");
  return { Contract };
};
