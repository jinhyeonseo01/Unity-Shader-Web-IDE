import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/checks/fixtures/check-index-client-retry.fixture.ts",
    tempPrefix: ".tmp-check-index-client-retry-",
  });
}

main().catch((error) => {
  process.stderr.write(`[check-index-client-retry] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
