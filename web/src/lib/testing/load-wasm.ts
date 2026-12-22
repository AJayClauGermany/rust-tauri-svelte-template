// Component tests have no server to fetch WebAssembly from, so load it before they start.
import { readFileSync } from "node:fs";

import { initSync } from "../platform/web/wasm/app_wasm.js";

initSync({ module: readFileSync("src/lib/platform/web/wasm/app_wasm_bg.wasm") });
