import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  convertAliasToCodeDocRelativePath,
  convertSourcePathToAlias,
  getRelativePathForMarkdownLink,
  newSymbolAnchorId,
} from "./_lib/generated-code-nav.mjs";
import {
  getGeneratedPipelineConfig,
  getGeneratedPipelinePackage,
  resolveGeneratedPipelineContext,
} from "./_lib/generated-pipeline-context.mjs";
import { getHlslFiles, tryParseFunctionDefinitionAt } from "./_lib/hlsl-parse.mjs";
import { formatLocalDate } from "./_lib/date-format.mjs";

function parseCliArgs(argv) {
  const result = {
    unityProjectRoot: ".",
    outputDir: "",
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
    } else if (token === "--output-dir" || token === "-OutputDir") {
      result.outputDir = consumeNext() || "";
    }
  }
  return result;
}

async function ensureDir(targetPath) {
  await fs.mkdir(targetPath, { recursive: true });
}

function escapeHtmlAttr(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function convertCodeDocPathToAlias(codeRoot, docPath) {
  const root = path.resolve(codeRoot);
  const doc = path.resolve(docPath);
  const relative = doc.startsWith(root) ? path.relative(root, doc).replace(/\\/g, "/") : "";
  if (!relative) {
    return null;
  }
  const noExt = relative.toLowerCase().endsWith(".md") ? relative.slice(0, -3) : relative;
  if (noExt.startsWith("URP/")) {
    return `<URP>/${noExt.slice(4)}`;
  }
  if (noExt.startsWith("CORE/")) {
    return `<CORE>/${noExt.slice(5)}`;
  }
  return noExt;
}

async function writeStaleCodeFallbackPage(docPath, alias, versionDir, dateLabel) {
  const md = [];
  md.push("---");
  md.push(`title: "Shader Viewer - ${alias} (Unavailable)"`);
  md.push(`description: "Unity ${versionDir} 생성 런에서 소스가 없어 fallback으로 대체된 코드 문서"`);
  md.push("---");
  md.push("");
  md.push(`# Shader Code Viewer: \`${alias}\``);
  md.push("");
  md.push(`- 생성일: ${dateLabel}`);
  md.push("- 상태: Unavailable in current generate run");
  md.push("");
  md.push("> 현재 환경에서는 이 파일의 소스 패키지를 찾지 못해 시맨틱 인덱스/뷰어 메타데이터를 생성하지 못했습니다.");
  md.push("");
  md.push("> 구 코드블록 잔존을 방지하기 위해 fallback 페이지로 교체되었습니다.");
  await fs.writeFile(docPath, `${md.join("\n")}\n`, "utf8");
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
  const urpRoot = urpPackage.root;
  const coreRoot = corePackage?.root || null;
  if (!coreRoot) {
    process.stderr.write(`Warning: SRP Core package not found under: ${projectRoot} (URP-only mode)\n`);
  }

  const urpVersion = urpPackage.version;
  const coreVersion = corePackage?.version || null;
  const urpDirName = pipelineContext.versionDirName;
  const versionRoot = path.join(repoRoot, ...pipelineConfig.generatedRoot.split("/"), urpDirName);
  const codeRoot = args.outputDir?.trim() ? path.resolve(args.outputDir) : path.join(versionRoot, "code");
  await ensureDir(codeRoot);

  const roots = [];
  for (const subdir of urpPackage.sourceSubdirs || []) {
    roots.push(path.join(urpRoot, subdir));
  }
  if (coreRoot && corePackage) {
    for (const subdir of corePackage.sourceSubdirs || []) {
      roots.push(path.join(coreRoot, subdir));
    }
  }

  const sourceFiles = await getHlslFiles(roots);
  const rows = [];
  const generatedPaths = new Set();
  const now = formatLocalDate();

  for (const filePath of [...sourceFiles].sort((a, b) => a.localeCompare(b))) {
    // eslint-disable-next-line no-await-in-loop
    const raw = await fs.readFile(filePath, "utf8");
    const lines = raw.split(/\r?\n/);
    const alias = convertSourcePathToAlias(filePath, { urpRoot, coreRoot });
    const codeRelative = convertAliasToCodeDocRelativePath(alias);
    const codeOutPath = path.join(versionRoot, ...codeRelative.split("/"));
    // eslint-disable-next-line no-await-in-loop
    await ensureDir(path.dirname(codeOutPath));

    const functions = [];
    const structs = [];
    const macros = [];
    const includes = [];

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const includeMatch = /^\s*#\s*include(?:_with_pragmas)?\s+"([^"]+)"/.exec(line);
      if (includeMatch) {
        includes.push({ kind: "in", name: includeMatch[1], line: i + 1, snippet: line.trim() });
      }
      const macroMatch = /^\s*#\s*define\s+([A-Za-z_]\w*)\b/.exec(line);
      if (macroMatch) {
        macros.push({ kind: "mc", name: macroMatch[1], line: i + 1, snippet: line.trim() });
      }
      const structMatch = /^\s*struct\s+([A-Za-z_]\w*)\b/.exec(line);
      if (structMatch && !(/;\s*$/.test(line) && !/\{/.test(line))) {
        structs.push({ kind: "st", name: structMatch[1], line: i + 1, snippet: line.trim() });
      }
    }

    for (let i = 0; i < lines.length; i += 1) {
      const parsed = tryParseFunctionDefinitionAt(lines, i);
      if (!parsed) {
        continue;
      }
      functions.push({
        kind: "fn",
        name: parsed.name,
        line: i + 1,
        signature: parsed.signature,
        snippet: lines[i].trim(),
      });
      if (parsed.endIndex > i) {
        i = parsed.endIndex;
      }
    }

    const allSymbols = [];
    for (const item of functions) {
      allSymbols.push({
        kind: "fn",
        name: item.name,
        line: item.line,
        label: "Function",
        snippet: item.signature,
        anchor: newSymbolAnchorId("fn", item.name, item.line),
      });
    }
    for (const item of structs) {
      allSymbols.push({
        kind: "st",
        name: item.name,
        line: item.line,
        label: "Struct",
        snippet: item.snippet,
        anchor: newSymbolAnchorId("st", item.name, item.line),
      });
    }
    for (const item of macros) {
      allSymbols.push({
        kind: "mc",
        name: item.name,
        line: item.line,
        label: "Macro",
        snippet: item.snippet,
        anchor: newSymbolAnchorId("mc", item.name, item.line),
      });
    }
    for (const item of includes) {
      allSymbols.push({
        kind: "in",
        name: item.name,
        line: item.line,
        label: "Include",
        snippet: item.snippet,
        anchor: newSymbolAnchorId("in", item.name, item.line),
      });
    }
    allSymbols.sort((a, b) => (a.line === b.line ? a.name.localeCompare(b.name) : a.line - b.line));

    const routePath = `/generated/${urpDirName}/${codeRelative.replace(/\.md$/, "").replace(/\\/g, "/")}`;
    const escapedAlias = escapeHtmlAttr(alias);
    const escapedVersion = escapeHtmlAttr(urpDirName);
    const escapedRoute = escapeHtmlAttr(routePath);

    const indexPath = path.join(codeRoot, "index.md");
    const symbolsFunctions = path.join(versionRoot, "symbols", "functions.md");
    const symbolsStructs = path.join(versionRoot, "symbols", "structs.md");
    const symbolsMacros = path.join(versionRoot, "symbols", "macros.md");
    const symbolsIncludes = path.join(versionRoot, "symbols", "includes.md");
    const symbolsComputeFiles = path.join(versionRoot, "symbols", "compute-files.md");
    const xrefPath = path.join(versionRoot, "xref", "lit-key-symbols.md");

    const linkCodeIndex = getRelativePathForMarkdownLink(codeOutPath, indexPath);
    const linkFunctions = getRelativePathForMarkdownLink(codeOutPath, symbolsFunctions);
    const linkStructs = getRelativePathForMarkdownLink(codeOutPath, symbolsStructs);
    const linkMacros = getRelativePathForMarkdownLink(codeOutPath, symbolsMacros);
    const linkIncludes = getRelativePathForMarkdownLink(codeOutPath, symbolsIncludes);
    const linkComputeFiles = getRelativePathForMarkdownLink(codeOutPath, symbolsComputeFiles);
    const linkXref = getRelativePathForMarkdownLink(codeOutPath, xrefPath);

    const md = [];
    md.push("---");
    md.push(`title: "Shader Viewer - ${alias}"`);
    md.push(`description: "Unity ${urpDirName} Shader/HLSL Code Viewer"`);
    md.push("---");
    md.push("");
    md.push(`# Shader Code Viewer: \`${alias}\``);
    md.push("");
    md.push(`- 생성일: ${now}`);
    md.push(`- URP 버전: "${urpVersion}"`);
    md.push(`- Core 버전: "${coreVersion}"`);
    md.push(`- 라인 수: ${lines.length}`);
    md.push(`- 파일 인덱스: [code/index.md](${linkCodeIndex})`);
    md.push(`- 함수 인덱스: [symbols/functions.md](${linkFunctions})`);
    md.push(`- 구조체 인덱스: [symbols/structs.md](${linkStructs})`);
    md.push(`- 매크로 인덱스: [symbols/macros.md](${linkMacros})`);
    md.push(`- include 인덱스: [symbols/includes.md](${linkIncludes})`);
    md.push(`- compute 파일 인덱스: [symbols/compute-files.md](${linkComputeFiles})`);
    md.push(`- Lit 키 심볼 xref: [xref/lit-key-symbols.md](${linkXref})`);
    md.push("");
    md.push("## Symbol Index");
    md.push("");
    if (allSymbols.length === 0) {
      md.push("- (추출된 함수/구조체/매크로/include 없음)");
    } else {
      md.push("| Kind | Name | Line | Jump |");
      md.push("|---|---|---:|---|");
      for (const sym of allSymbols) {
        md.push(`| ${sym.label} | \`${sym.name}\` | ${sym.line} | [go](#${sym.anchor}) |`);
      }
    }
    md.push("");
    md.push("## Shader Code Viewer");
    md.push("");
    md.push('<a id="code"></a>');
    md.push(
      `<div data-shader-viewer-root data-viewer-version="${escapedVersion}" data-file-id="${escapedAlias}" data-route-path="${escapedRoute}" class="shader-code-viewer-root"></div>`,
    );
    md.push("");
    md.push("> JavaScript가 비활성화된 경우 인터랙션 기능(정의 이동/참조/hover/outline)은 동작하지 않습니다.");
    md.push("");
    md.push('<div class="shader-viewer-legacy-anchors" aria-hidden="true">');
    for (const sym of allSymbols) {
      md.push(`<a id="${sym.anchor}"></a>`);
    }
    md.push("</div>");

    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(codeOutPath, `${md.join("\n")}\n`, "utf8");
    generatedPaths.add(path.resolve(codeOutPath));

    rows.push({
      alias,
      outPath: codeOutPath,
      type: path.extname(filePath).toLowerCase(),
      lines: lines.length,
      functions: functions.length,
      structs: structs.length,
      macros: macros.length,
      includes: includes.length,
    });
  }

  const indexOut = path.join(codeRoot, "index.md");
  let staleRewritten = 0;

  async function listMarkdownFiles(rootDir, out = []) {
    let entries = [];
    try {
      entries = await fs.readdir(rootDir, { withFileTypes: true });
    } catch {
      return out;
    }
    for (const entry of entries) {
      const absolute = path.join(rootDir, entry.name);
      if (entry.isDirectory()) {
        // eslint-disable-next-line no-await-in-loop
        await listMarkdownFiles(absolute, out);
      } else if (entry.isFile() && /\.md$/i.test(entry.name)) {
        out.push(absolute);
      }
    }
    return out;
  }

  const existingDocs = await listMarkdownFiles(codeRoot);
  for (const docPath of existingDocs) {
    if (path.resolve(docPath) === path.resolve(indexOut)) {
      continue;
    }
    if (generatedPaths.has(path.resolve(docPath))) {
      continue;
    }
    const staleAlias = convertCodeDocPathToAlias(codeRoot, docPath);
    if (!staleAlias?.trim()) {
      continue;
    }
    // eslint-disable-next-line no-await-in-loop
    await writeStaleCodeFallbackPage(docPath, staleAlias, urpDirName, now);
    staleRewritten += 1;
  }

  const indexMd = [];
  indexMd.push("---");
  indexMd.push('title: "Shader Code Viewer Index"');
  indexMd.push(`description: "Unity ${urpDirName} URP/Core HLSL + Shader Viewer 파일 인덱스."`);
  indexMd.push("---");
  indexMd.push("");
  indexMd.push("# Shader Code Viewer Index");
  indexMd.push("");
  indexMd.push(`- 생성일: ${now}`);
  indexMd.push(`- URP 버전: "${urpVersion}"`);
  indexMd.push(`- Core 버전: "${coreVersion}"`);
  indexMd.push(`- 파일 수: ${rows.length}`);
  indexMd.push("");
  indexMd.push("## Links");
  indexMd.push("");
  indexMd.push("- [symbols/functions.md](../symbols/functions.md)");
  indexMd.push("- [symbols/structs.md](../symbols/structs.md)");
  indexMd.push("- [symbols/macros.md](../symbols/macros.md)");
  indexMd.push("- [symbols/includes.md](../symbols/includes.md)");
  indexMd.push("- [symbols/files.md](../symbols/files.md)");
  indexMd.push("- [symbols/shader-files.md](../symbols/shader-files.md)");
  indexMd.push("- [symbols/compute-files.md](../symbols/compute-files.md)");
  indexMd.push("- [xref/lit-key-symbols.md](../xref/lit-key-symbols.md)");
  indexMd.push("- [graph-view/index.md](../../graph-view/index.md)");
  indexMd.push("");

  const featuredRows = [];
  for (const alias of pipelineConfig.featuredShaderAliases || []) {
    const found = rows.find((row) => row.alias === alias);
    if (found) {
      featuredRows.push(found);
    }
  }
  if (featuredRows.length > 0) {
    indexMd.push("## Featured Shader Pages");
    indexMd.push("");
    for (const row of featuredRows) {
      indexMd.push(`- [\`${row.alias}\`](${getRelativePathForMarkdownLink(indexOut, row.outPath)})`);
    }
    indexMd.push("");
  }

  indexMd.push("## Files");
  indexMd.push("");
  indexMd.push("| File | Type | Lines | Functions | Structs | Macros | Includes |");
  indexMd.push("|---|---|---:|---:|---:|---:|---:|");
  for (const row of [...rows].sort((a, b) => a.alias.localeCompare(b.alias))) {
    indexMd.push(
      `| [\`${row.alias}\`](${getRelativePathForMarkdownLink(indexOut, row.outPath)}) | \`${row.type}\` | ${row.lines} | ${row.functions} | ${row.structs} | ${row.macros} | ${row.includes} |`,
    );
  }
  await fs.writeFile(indexOut, `${indexMd.join("\n")}\n`, "utf8");

  process.stdout.write("Wrote code pages:\n");
  process.stdout.write(` - ${indexOut}\n`);
  process.stdout.write(` - file pages: ${rows.length}\n`);
  process.stdout.write(` - stale fallback pages: ${staleRewritten}\n`);
}

main().catch((error) => {
  process.stderr.write(`[generate-urp-hlsl-code-pages] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
