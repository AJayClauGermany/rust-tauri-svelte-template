import { about } from "#lib/server/about.ts";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = () => Response.json(about());
