import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/checks/fixtures/check-model-lifecycle.fixture.ts",
    tempPrefix: ".tmp-check-model-lifecycle-",
    runtimeHelperRelPaths: ["src/scripts/shader-viewer-v2/shared/callable-ranking-core.js"],
  });
}

main().catch((error) => {
  process.stderr.write(`[check-model-lifecycle] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
