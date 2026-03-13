import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function resolveRepoRootFromTool(importMetaUrl) {
  let current = path.dirname(fileURLToPath(importMetaUrl));
  while (true) {
    if (fs.existsSync(path.join(current, "package.json"))) {
      return current;
    }
    const parent = path.dirname(current);
    if (parent === current) {
      throw new Error(`failed to resolve repo root from ${importMetaUrl}`);
    }
    current = parent;
  }
}
