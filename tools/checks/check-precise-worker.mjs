import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/check-fixtures/check-precise-worker.fixture.ts",
    tempPrefix: ".tmp-check-precise-worker-",
    runtimeHelperRelPaths: ["src/scripts/shader-viewer-v2/shared/callable-ranking-core.js"],
  });
}

main().catch((error) => {
  process.stderr.write(`[check-precise-worker] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
