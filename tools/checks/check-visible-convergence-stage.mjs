import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/check-fixtures/check-visible-convergence-stage.fixture.ts",
    tempPrefix: ".tmp-check-visible-convergence-stage-",
  });
}

main().catch((error) => {
  process.stderr.write(`[check-visible-convergence-stage] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
