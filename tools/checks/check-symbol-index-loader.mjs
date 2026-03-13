import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/check-fixtures/check-symbol-index-loader.fixture.ts",
    tempPrefix: ".tmp-check-symbol-index-loader-",
    runtimeHelperRelPaths: ["src/scripts/shader-viewer-v2/shared/callable-ranking-core.js"],
  });
}

main().catch((error) => {
  process.stderr.write(`[check-symbol-index-loader] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
