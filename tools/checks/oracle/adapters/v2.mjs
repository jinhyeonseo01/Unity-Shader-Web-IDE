// Baseline adapter: the current v2 preprocessor (worker/preprocess), driven the
// way the IDE drives it when a file is opened on its own with the case's
// keywords and platform defines enabled as external macros.
// Requires running with --import ./tools/_lib/ts-register.mjs.

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export async function createAdapter({ repoRoot, readSource, PLATFORM_DEFINES, STAGE_DEFINES }) {
  const modUrl = pathToFileURL(path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "preprocess", "hlsl-preprocessor.ts")).href;
  const { preprocessHlslSourceComposite } = await import(modUrl);
  const manifestPath = path.join(repoRoot, "book", "public", "generated", "urp-17.5.0", "viewer-v2", "manifest.json");
  const includeGraph = JSON.parse(fs.readFileSync(manifestPath, "utf8")).includeGraph || [];
  const cache = new Map();

  return {
    async predictCase(entry, fileIds) {
      const defines = [
        ...(entry.keywords || []),
        ...Object.keys(PLATFORM_DEFINES[entry.platform] || {}),
        ...Object.keys(STAGE_DEFINES[entry.stage] || {}),
      ].sort();
      const out = new Map();
      for (const fileId of fileIds) {
        const key = `${fileId}|${defines.join(",")}`;
        if (!cache.has(key)) {
          const source = readSource(fileId);
          let active = new Set();
          if (source !== null) {
            const state = preprocessHlslSourceComposite({
              fileId,
              source,
              includeGraph,
              externalDefines: defines,
              resolveIncludeSource: (id) => readSource(id),
            });
            active = new Set(state.activeLines);
          }
          cache.set(key, active);
        }
        out.set(fileId, cache.get(key));
      }
      return out;
    },
  };
}
