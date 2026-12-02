import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/checks/fixtures/check-activity-progress.fixture.ts",
    tempPrefix: ".tmp-check-activity-progress-",
  });
}

main().catch((error) => {
  process.stderr.write(`[check-activity-progress] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
