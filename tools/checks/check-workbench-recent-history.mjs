import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/check-fixtures/check-workbench-recent-history.fixture.ts",
    tempPrefix: ".tmp-check-workbench-recent-history-",
  });
}

main().catch((error) => {
  process.stderr.write(`[check-workbench-recent-history] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
