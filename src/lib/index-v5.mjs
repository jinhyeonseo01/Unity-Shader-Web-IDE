// Build-time reader for the active Index v5 output (book/public/generated/v5):
// `current.json` names the output folder; files are read from there.
// Shared by the site pages (ide-source-index, symbol-pages) and the SEO check.

import fs from "node:fs";
import path from "node:path";

export const DEFAULT_GENERATED_ROOT = path.join(process.cwd(), "book", "public", "generated");

/**
 * @returns {{ root: string, dir: string, manifest: any, readJson: (rel: string) => any,
 *   sourcePath: (key: string) => string } | null} null when the index is not generated
 */
export function readIndexV5(generatedRoot = DEFAULT_GENERATED_ROOT) {
  try {
    const v5Root = path.join(generatedRoot, "v5");
    const current = JSON.parse(fs.readFileSync(path.join(v5Root, "current.json"), "utf8"));
    const dir = path.join(v5Root, current.root);
    const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(dir, rel), "utf8"));
    return {
      root: current.root,
      dir,
      manifest: readJson("manifest.json"),
      readJson,
      sourcePath: (key) => path.join(dir, "sources", `${key}.txt`),
    };
  } catch {
    return null;
  }
}
