import { version } from "../../../package.json";
import type { About } from "../platform/backend.ts";

/** Says which version of the app this is. SvelteKit keeps this folder out of the browser. */
export const about = (): About => ({ version });
