// `pnpm release:index`: run before pushing to main. Updates release/index-v5
// (tools/_lib/index-release.mjs); commit the result. Running it again without
// input changes leaves the folder unchanged.

import { releaseIndex } from "./_lib/index-release.mjs";

try {
  const fingerprint = releaseIndex();
  process.stdout.write(`[release-index] release/index-v5 holds the index of ${fingerprint.slice(0, 12)}; commit it before pushing\n`);
} catch (error) {
  process.stderr.write(`[release-index] ${error.message}\n`);
  process.exit(1);
}
