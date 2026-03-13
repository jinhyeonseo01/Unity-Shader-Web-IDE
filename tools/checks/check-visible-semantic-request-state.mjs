import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/check-fixtures/check-visible-semantic-request-state.fixture.ts",
    tempPrefix: ".tmp-check-visible-semantic-request-state-",
  });
}

main().catch((error) => {
  process.stderr.write(`[check-visible-semantic-request-state] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
