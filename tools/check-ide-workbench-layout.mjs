import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

async function readUtf8(filePath) {
  return fs.readFile(filePath, "utf8");
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");

  const cssPath = path.join(repoRoot, "src", "styles", "shader-viewer-v2.css");
  const layoutFacadePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "ui", "layout.ts");
  const layoutMarkupPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "ui", "layout-markup.ts");
  const layoutQueryPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "ui", "layout-query.ts");
  const workbenchPagesSurfacePath = path.join(
    repoRoot,
    "src",
    "scripts",
    "shader-viewer-v2",
    "bootstrap",
    "workbench-pages-surface.ts",
  );
  const workbenchStatePath = path.join(
    repoRoot,
    "src",
    "scripts",
    "shader-viewer-v2",
    "state",
    "workbench-state.ts",
  );

  const [cssSource, layoutFacadeSource, layoutMarkupSource, layoutQuerySource, workbenchPagesSurfaceSource, workbenchStateSource] = await Promise.all([
    readUtf8(cssPath),
    readUtf8(layoutFacadePath),
    readUtf8(layoutMarkupPath),
    readUtf8(layoutQueryPath),
    readUtf8(workbenchPagesSurfacePath),
    readUtf8(workbenchStatePath),
  ]);

  assert(
    /grid-template-areas:\s*"toolbar"\s*"tabs"\s*"workbench"\s*"footer"/m.test(cssSource),
    "missing fixed main-grid area contract in shader-viewer-v2.css",
  );
  assert(
    /shader-viewer-v2-main\[data-svv2-page-mode="graph"\]/m.test(cssSource)
      && /shader-viewer-v2-main\[data-svv2-page-mode="index"\]/m.test(cssSource)
      && /shader-viewer-v2-main\[data-svv2-page-mode="docs"\]/m.test(cssSource),
    "missing non-code page row-collapse selectors on .shader-viewer-v2-main",
  );
  assert(
    /grid-template-rows:\s*auto\s+0\s+minmax\(0,\s*1fr\)\s+auto/m.test(cssSource),
    "missing non-code page row-collapse grid-template-rows contract",
  );
  assert(/\.shader-viewer-v2-toolbar\s*{\s*grid-area:\s*toolbar;/m.test(cssSource), "toolbar grid-area is missing");
  assert(/\.shader-viewer-v2-workbench\s*{[\s\S]*grid-area:\s*workbench;/m.test(cssSource), "workbench grid-area is missing");
  assert(/\.shader-viewer-v2-footer\s*{[\s\S]*grid-area:\s*footer;/m.test(cssSource), "footer grid-area is missing");

  assert(
    /<section class="shader-viewer-v2-main" data-svv2-main>/m.test(layoutMarkupSource),
    "layout-markup.ts must expose data-svv2-main on workbench main section",
  );
  assert(
    /mainEl:\s*root\.querySelector<HTMLElement>\("\[data-svv2-main\]"\)!/m.test(layoutQuerySource),
    "layout-query.ts must bind mainEl",
  );
  assert(
    /renderViewerV2LayoutMarkup\(/m.test(layoutFacadeSource) && /queryViewerV2Layout\(/m.test(layoutFacadeSource),
    "layout.ts must remain a thin facade over layout-markup/layout-query",
  );

  assert(
    /resolveViewerV2WorkbenchPageMode/m.test(workbenchStateSource),
    "workbench-state.ts must define resolveViewerV2WorkbenchPageMode",
  );
  assert(
    /state\.layout\.mainEl\.dataset\.svv2PageMode\s*=\s*resolvedMode\.surfaceMode/m.test(workbenchPagesSurfaceSource),
    "workbench-pages-surface.ts must set main workbench page mode dataset",
  );
  assert(
    /state\.layout\.shellEl\.dataset\.svv2PageMode\s*=\s*resolvedMode\.surfaceMode/m.test(workbenchPagesSurfaceSource),
    "workbench-pages-surface.ts must set shell page mode dataset",
  );

  console.log("PASS check:ide-layout");
}

main().catch((error) => {
  console.error(`FAIL check:ide-layout :: ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
});
