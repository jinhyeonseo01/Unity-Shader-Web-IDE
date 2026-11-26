// Build-time reader for the active Index v5 output (book/public/generated/v5):
// `current.json` names the output folder; files are read from there.
// Shared by the site pages (ide-source-index, symbol-pages) and the SEO check.

import fs from "node:fs";
import path from "node:path";

export const DEFAULT_GENERATED_ROOT = path.join(process.cwd(), "book", "public", "generated");

/**
 * `packageVersion`: the URP package version from the manifest (e.g. "17.6.0"). The
 * folder name (`root`) is only an address; nothing parses it.
 * @returns {{ root: string, dir: string, manifest: any, packageVersion: string, readJson: (rel: string) => any,
 *   sourcePath: (key: string) => string } | null} null when the index is not generated
 */
export function readIndexV5(generatedRoot = DEFAULT_GENERATED_ROOT) {
  try {
    const v5Root = path.join(generatedRoot, "v5");
    const current = JSON.parse(fs.readFileSync(path.join(v5Root, "current.json"), "utf8"));
    const dir = path.join(v5Root, current.root);
    const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(dir, rel), "utf8"));
    const manifest = readJson("manifest.json");
    return {
      root: current.root,
      dir,
      manifest,
      packageVersion: manifest.packages?.find((p) => p.name === "com.unity.render-pipelines.universal")?.version ?? "",
      readJson,
      sourcePath: (key) => path.join(dir, "sources", `${key}.txt`),
    };
  } catch {
    return null;
  }
}
