import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import type { Plugin } from "vite-plus";

const FILE = "service-worker.js";

/** Builds `src/service-worker`, and tells it which files the app consists of. */
export function serviceWorker(): Plugin {
  let publicDir = "";

  return {
    name: "service-worker",
    apply: "build",
    configResolved(config) {
      ({ publicDir } = config);
    },
    buildStart() {
      this.emitFile({ type: "chunk", id: "src/service-worker/index.ts", fileName: FILE });
    },
    generateBundle: {
      // Once everything else, such as `index.html`, is in the bundle.
      order: "post",
      handler(_options, bundle) {
        const worker = bundle[FILE];
        if (worker?.type !== "chunk") {
          this.error(`${FILE} was not built`);
        }
        // Changes with every file, so that a new version never serves files of an old one.
        const version = createHash("sha256");
        const files: string[] = [];
        const add = (file: string, content: string | Uint8Array) => {
          files.push(`/${file}`);
          version.update(file).update(content);
        };
        for (const [file, output] of Object.entries(bundle)) {
          if (output !== worker) {
            add(file, output.type === "chunk" ? output.code : output.source);
          }
        }
        for (const entry of readdirSync(publicDir, { recursive: true, withFileTypes: true })) {
          if (entry.isFile()) {
            const file = path.join(entry.parentPath, entry.name);
            add(path.relative(publicDir, file).replaceAll("\\", "/"), readFileSync(file));
          }
        }
        version.update(worker.code);
        const constants = { FILES: files, VERSION: version.digest("hex").slice(0, 16) };
        worker.code = `${Object.entries(constants)
          .map(([name, value]) => `const ${name}=${JSON.stringify(value)};`)
          .join("")}${worker.code}`;
      },
    },
  };
}
