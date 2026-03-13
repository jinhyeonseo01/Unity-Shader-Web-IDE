import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileAndRunTsFixture } from "./_lib/run-ts-fixture-check.mjs";

export async function runAnalysisBridgeMacroChecks(repoRoot) {
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/check-fixtures/check-analysis-bridge-macros.fixture.ts",
    tempPrefix: ".tmp-check-analysis-bridge-macros-",
  });
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  await runAnalysisBridgeMacroChecks(repoRoot);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    process.stderr.write(`[check-analysis-bridge-macros] error: ${String(error?.stack ?? error)}\n`);
    process.exitCode = 1;
  });
}
