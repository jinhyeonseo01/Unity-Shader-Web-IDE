import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/checks/fixtures/check-include-graph-model.fixture.ts",
    tempPrefix: ".tmp-check-include-graph-model-",
  });
}

main().catch((error) => {
  process.stderr.write(`[check-include-graph-model] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
