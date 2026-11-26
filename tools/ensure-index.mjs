// Builds Index v5 only when its inputs changed (plan Phase 7: no index
// generation in the deploy build). The inputs and their fingerprint
// (.cache/index-v5-stamp.json, written by build-index) are defined in
// tools/_lib/index-build.mjs. With a current index, `prebuild` skips the
// generation; deploying a locally built dist (`pnpm deploy:pages`) never runs it.
//
//   node tools/ensure-index.mjs [--force]

import { ensureIndex } from "./_lib/index-build.mjs";

try {
  ensureIndex({ force: process.argv.includes("--force") });
} catch (error) {
  process.stderr.write(`[ensure-index] ${error.message}\n`);
  process.exit(1);
}
