import { compileAndRunTsFixture, resolveRepoRootFromTool } from "../_lib/run-ts-fixture-check.mjs";

async function main() {
  const repoRoot = resolveRepoRootFromTool(import.meta.url);
  await compileAndRunTsFixture({
    repoRoot,
    fixtureRelPath: "tools/checks/fixtures/check-workspace-file-templates.fixture.ts",
    tempPrefix: ".tmp-check-workspace-file-templates-",
  });
}

main().catch((error) => {
  process.stderr.write(`[check-workspace-file-templates] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
