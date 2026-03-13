import path from "node:path";
import { runAnalysisBridgeMacroChecks } from "./check-analysis-bridge-macros.mjs";
import { resolveRepoRootFromTool } from "../_lib/tool-paths.mjs";
import {
  formatResultLine,
  listGeneratedVersions,
  verifyGeneratedVersion,
} from "../check-intellisense-v2/checks-generated-manifest.mjs";
import { runBootstrapFoundationChecks } from "../check-intellisense-v2/checks-bootstrap-foundation.mjs";
import { runRuntimeContractChecks } from "../check-intellisense-v2/checks-runtime-contracts.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listGeneratedVersions(generatedRoot);
  if (versionDirs.length === 0) {
    process.stdout.write("[check-intellisense-v2] skip: no viewer-v2 manifests\n");
    return;
  }

  await runBootstrapFoundationChecks(repoRoot);
  await runRuntimeContractChecks(repoRoot);
  await runAnalysisBridgeMacroChecks(repoRoot);

  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await verifyGeneratedVersion(generatedRoot, versionDir, repoRoot);
    process.stdout.write(`${formatResultLine(repoRoot, result)}\n`);
  }
}

main().catch((error) => {
  process.stderr.write(`[check-intellisense-v2] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
