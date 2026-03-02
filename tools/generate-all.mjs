import fs from "node:fs/promises";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  getGeneratedPipelineConfig,
  getGeneratedPipelinePackage,
  resolveGeneratedPipelineContext,
} from "./_lib/generated-pipeline-context.mjs";
import { formatLocalDate } from "./_lib/date-format.mjs";

function parseCliArgs(argv) {
  const result = {
    unityProjectRoot: ".",
  };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const next = argv[i + 1];
    const consumeNext = () => {
      i += 1;
      return next;
    };
    if (token === "--unity-project-root" || token === "-UnityProjectRoot") {
      result.unityProjectRoot = consumeNext() || ".";
    }
  }
  return result;
}

async function ensureDir(targetPath) {
  await fs.mkdir(targetPath, { recursive: true });
}

function runNodeScript(repoRoot, scriptPath, args = []) {
  const fullScriptPath = path.join(repoRoot, "tools", scriptPath);
  const out = spawnSync(process.execPath, [fullScriptPath, ...args], {
    cwd: repoRoot,
    stdio: "inherit",
    encoding: "utf8",
  });
  if (out.status !== 0) {
    throw new Error(`Failed: node tools/${scriptPath} ${args.join(" ")}`.trim());
  }
}

async function writeShaderReferenceGraphPage({ outputRoot, versionDir, dateLabel, locale = "ko" }) {
  const graphDir = path.join(outputRoot, "graph-view");
  await ensureDir(graphDir);
  const graphPath = path.join(graphDir, "index.md");

  const md = [];
  if (locale === "en") {
    md.push("---");
    md.push('title: "Shader Reference Graph Viewer"');
    md.push(`description: "Include-based shader reference graph view for Unity ${versionDir}."`);
    md.push("---");
    md.push("");
    md.push("# Shader Reference Graph Viewer");
    md.push("");
    md.push("## Graph Viewer");
    md.push("");
    md.push(`<div data-shader-refgraph-root data-viewer-version="${versionDir}" class="shader-refgraph-root"></div>`);
    md.push("");
    md.push("> Controls");
    md.push("> - Mouse wheel scroll: zoom in/out");
    md.push("> - Middle-click drag: pan view");
    md.push("> - Left-click drag (empty space): pan view");
    md.push("> - Left-click (node): focus");
    md.push("> - Right-click: clear focus and pause simulation");
    md.push("");
    md.push("> TIP");
    md.push(
      "> Line semantics: Both solid and dashed lines represent valid reference relationships. Solid lines indicate primary (direct) references, while dashed lines indicate secondary (indirect) references. Blue indicates the file that issues the include call, and yellow indicates the file being included.",
    );
    md.push("> If nodes keep moving and left-click focus is hard to lock, right-click once on empty space and then left-click again.");
    md.push("");
    md.push("> The graph explores downstream/upstream references using include relationships only.");
    md.push("");
    md.push(`- Generated on: ${dateLabel}`);
    md.push(`- Default target version: \`${versionDir}\``);
    md.push(`- Code Viewer Index: [../${versionDir}/code/index.md](../${versionDir}/code/index.md)`);
  } else {
    md.push("---");
    md.push('title: "Shader Reference Graph Viewer"');
    md.push(`description: "Unity ${versionDir} include 기반 셰이더 참조 그래프 뷰."`);
    md.push("---");
    md.push("");
    md.push("# Shader Reference Graph Viewer");
    md.push("");
    md.push("## Graph Viewer");
    md.push("");
    md.push(`<div data-shader-refgraph-root data-viewer-version="${versionDir}" class="shader-refgraph-root"></div>`);
    md.push("");
    md.push("> 조작");
    md.push("> - 휠 스크롤: 확대/축소");
    md.push("> - 휠 클릭 드래그: 화면 이동");
    md.push("> - 좌클릭 드래그(빈 영역): 화면 이동");
    md.push("> - 좌클릭(노드): 포커스");
    md.push("> - 우클릭: 포커스 취소, 시뮬레이션 정지");
    md.push("");
    md.push("> TIP");
    md.push(
      "> 선 의미: 실선과 점선은 모두 참조 관계를 의미합니다. 실선은 대표(직접) 참조, 점선은 보조(간접) 참조입니다. 파란색은 include를 호출하는 파일, 노란색은 include되는 파일을 나타냅니다.",
    );
    md.push("> 클릭 시 노드가 이동하여 좌클릭 포커스가 잘 안된다면 빈 공간에 1회 우클릭 후 좌클릭을 해보세요.");
    md.push("");
    md.push("> include 관계만을 사용해 하향/역방향 참조를 탐색합니다.");
    md.push("");
    md.push(`- 생성일: ${dateLabel}`);
    md.push(`- 기본 대상 버전: \`${versionDir}\``);
    md.push(`- Code Viewer Index: [../${versionDir}/code/index.md](../${versionDir}/code/index.md)`);
  }

  await fs.writeFile(graphPath, `${md.join("\n")}\n`, "utf8");
  return graphPath;
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const pipelineConfig = await getGeneratedPipelineConfig(repoRoot);
  const pipelineContext = await resolveGeneratedPipelineContext({
    projectRoot: args.unityProjectRoot,
    repoRoot,
    config: pipelineConfig,
  });
  const projectRoot = pipelineContext.projectRoot;

  const urpPackage = getGeneratedPipelinePackage(pipelineContext.packages, "URP");
  if (!urpPackage?.root) {
    throw new Error(`URP package not found under: ${projectRoot}`);
  }
  const corePackage = getGeneratedPipelinePackage(pipelineContext.packages, "CORE");
  if (!corePackage?.root) {
    throw new Error(`SRP Core package not found under: ${projectRoot}`);
  }

  const urpVersion = urpPackage.version;
  const coreVersion = corePackage.version;
  const urpDirName = pipelineContext.versionDirName;

  const generatedRoot = path.join(repoRoot, ...pipelineConfig.generatedRoot.split("/"));
  const versionRoot = path.join(generatedRoot, urpDirName);
  const symbolsDir = path.join(versionRoot, "symbols");
  const xrefDir = path.join(versionRoot, "xref");
  const codeDir = path.join(versionRoot, "code");
  const publicGeneratedRoot = path.join(repoRoot, ...pipelineConfig.publicGeneratedRoot.split("/"));
  const viewerDir = path.join(publicGeneratedRoot, urpDirName, "viewer");

  await ensureDir(versionRoot);
  await ensureDir(symbolsDir);
  await ensureDir(xrefDir);
  await ensureDir(codeDir);

  const litMapStable = path.join(generatedRoot, "urp-lit-map.md");
  const litMapVersioned = path.join(versionRoot, "urp-lit-map.md");

  runNodeScript(repoRoot, "generate-urp-hlsl-code-pages.mjs", [
    "--unity-project-root",
    projectRoot,
    "--output-dir",
    codeDir,
  ]);
  runNodeScript(repoRoot, "generate-urp-lit-map.mjs", [
    "--unity-project-root",
    projectRoot,
    "--output-path",
    litMapStable,
  ]);
  runNodeScript(repoRoot, "generate-urp-lit-map.mjs", [
    "--unity-project-root",
    projectRoot,
    "--output-path",
    litMapVersioned,
  ]);
  runNodeScript(repoRoot, "generate-urp-hlsl-symbol-index.mjs", [
    "--unity-project-root",
    projectRoot,
    "--output-dir",
    symbolsDir,
  ]);
  runNodeScript(repoRoot, "generate-urp-hlsl-xref.mjs", [
    "--unity-project-root",
    projectRoot,
    "--output-path",
    path.join(xrefDir, "lit-key-symbols.md"),
  ]);
  runNodeScript(repoRoot, "generate-shader-viewer-index.mjs");
  runNodeScript(repoRoot, "generate-shader-viewer-index-v2.mjs", [
    "--unity-project-root",
    projectRoot,
  ]);

  const now = formatLocalDate();
  const graphViewDocPath = await writeShaderReferenceGraphPage({
    outputRoot: generatedRoot,
    versionDir: urpDirName,
    dateLabel: now,
    locale: "ko",
  });
  const enGeneratedRoot = path.join(repoRoot, "book", "i18n", "en", "generated");
  const graphViewDocPathEn = await writeShaderReferenceGraphPage({
    outputRoot: enGeneratedRoot,
    versionDir: urpDirName,
    dateLabel: now,
    locale: "en",
  });

  const readmePath = path.join(generatedRoot, "README.md");
  const generatedRootLabel = pipelineConfig.generatedRoot;
  const publicGeneratedRootLabel = pipelineConfig.publicGeneratedRoot;
  const md = [];
  md.push("---");
  md.push('title: "Generated"');
  md.push('description: "tools/ 스크립트로 생성한 URP include 맵/심볼 인덱스/xref 모음."');
  md.push("---");
  md.push("");
  md.push("# Generated");
  md.push("");
  md.push("이 폴더는 **자동 생성 산출물**을 저장하기 위한 공간입니다.");
  md.push("");
  md.push("## 최신 생성 정보");
  md.push("");
  md.push(`- 생성일: ${now}`);
  md.push(`- Unity 프로젝트 루트(이번 생성): "${projectRoot}"`);
  md.push(`- URP 버전: "${urpVersion}"`);
  md.push(`- Core 버전: "${coreVersion}"`);
  md.push(`- 출력 폴더: \`${generatedRootLabel}/${urpDirName}/\``);
  md.push("");
  md.push("## 생성 커맨드");
  md.push("");
  md.push("- 파이프라인 설정: `tools/generated-pipeline.config.json`");
  md.push("");
  md.push("```bash");
  md.push("node tools/generate-all.mjs --unity-project-root <YOUR_UNITY_PROJECT_ROOT>");
  md.push("```");
  md.push("");
  md.push("이번 생성에 사용한 커맨드:");
  md.push("");
  md.push("```bash");
  md.push(`node tools/generate-all.mjs --unity-project-root "${projectRoot}"`);
  md.push("```");
  md.push("");
  md.push("## 주요 산출물");
  md.push("");
  md.push(`- \`${generatedRootLabel}/urp-lit-map.md\` (stable path)`);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/urp-lit-map.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/symbols/functions.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/symbols/structs.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/symbols/macros.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/symbols/includes.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/symbols/files.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/symbols/shader-files.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/symbols/compute-files.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/xref/lit-key-symbols.md\``);
  md.push(`- \`${generatedRootLabel}/${urpDirName}/code/index.md\``);
  md.push(`- \`${generatedRootLabel}/graph-view/index.md\``);
  md.push("- `book/i18n/en/generated/graph-view/index.md` (EN)");
  md.push(`- \`${publicGeneratedRootLabel}/${urpDirName}/viewer/manifest.json\``);
  md.push(`- \`${publicGeneratedRootLabel}/${urpDirName}/viewer-v2/manifest.json\``);
  md.push("");
  md.push("## 빠른 Shader Viewer");
  md.push("");
  md.push("기본 `.shader` 파일 바로가기:");
  md.push("");
  md.push(`- [\`Lit.shader\`](./${urpDirName}/code/URP/Shaders/Lit.shader)`);
  md.push(`- [\`Unlit.shader\`](./${urpDirName}/code/URP/Shaders/Unlit.shader)`);
  md.push(`- [\`ComplexLit.shader\`](./${urpDirName}/code/URP/Shaders/ComplexLit.shader)`);
  md.push(`- [\`SimpleLit.shader\`](./${urpDirName}/code/URP/Shaders/SimpleLit.shader)`);
  md.push(`- [\`BakedLit.shader\`](./${urpDirName}/code/URP/Shaders/BakedLit.shader)`);
  md.push("");
  md.push("## 운영 원칙");
  md.push("");
  md.push("- URP 패키지 버전이 바뀌면(특히 `com.unity.render-pipelines.universal`), 다시 생성해 최신 상태로 유지하세요.");
  md.push("- 생성물은 **시그니처/필드/정의 위치/참조** 중심이며, 최종 판단은 로컬 패키지 소스를 기준으로 하세요.");
  md.push("- 코드 브라우저(`code/`)는 URP/Core HLSL·Shader를 정적 페이지로 내장해 사이트에서 직접 열람/하이라이트/상호참조 이동을 지원합니다.");

  await fs.writeFile(readmePath, `${md.join("\n")}\n`, "utf8");

  process.stdout.write("Done.\n");
  process.stdout.write(` - ${litMapStable}\n`);
  process.stdout.write(` - ${litMapVersioned}\n`);
  process.stdout.write(` - ${symbolsDir}\n`);
  process.stdout.write(` - ${xrefDir}\n`);
  process.stdout.write(` - ${codeDir}\n`);
  process.stdout.write(` - ${graphViewDocPath}\n`);
  process.stdout.write(` - ${graphViewDocPathEn}\n`);
  process.stdout.write(` - ${viewerDir}\n`);
  process.stdout.write(` - ${path.join(publicGeneratedRoot, urpDirName, "viewer-v2")}\n`);
}

main().catch((error) => {
  process.stderr.write(`[generate-all] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
