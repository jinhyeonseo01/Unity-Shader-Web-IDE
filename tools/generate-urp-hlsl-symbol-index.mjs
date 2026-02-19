import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  convertAliasToCodeDocAbsolutePath,
  convertSourcePathToAlias,
  getRelativePathForMarkdownLink,
  newSymbolAnchorId,
} from "./_lib/generated-code-nav.mjs";
import {
  getGeneratedPipelineConfig,
  getGeneratedPipelinePackage,
  resolveGeneratedPipelineContext,
} from "./_lib/generated-pipeline-context.mjs";
import { formatLocalDate } from "./_lib/date-format.mjs";
import {
  getHlslFiles,
  getParseLineMask,
  stripLineComment,
  tryParseFunctionDefinitionAt,
} from "./_lib/hlsl-parse.mjs";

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

function getCodeFileLink(aliasPath, fromFile, versionRoot) {
  const codeAbs = convertAliasToCodeDocAbsolutePath(aliasPath, versionRoot);
  return getRelativePathForMarkdownLink(fromFile, codeAbs);
}

function getCodeSymbolLink(aliasPath, fromFile, versionRoot, kind, name, line) {
  const fileLink = getCodeFileLink(aliasPath, fromFile, versionRoot);
  const anchor = newSymbolAnchorId(kind, name, line);
  return `${fileLink}#${anchor}`;
}

function compareByNameFileLine(a, b) {
  if (a.name !== b.name) {
    return a.name.localeCompare(b.name);
  }
  if (a.file !== b.file) {
    return a.file.localeCompare(b.file);
  }
  return a.line - b.line;
}

function addToFileGroup(map, file) {
  if (!map.has(file)) {
    map.set(file, { file, functions: [], structs: [], macros: [], includes: [] });
  }
  return map.get(file);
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

  const urpPackage = getGeneratedPipelinePackage(pipelineContext.packages, "URP");
  if (!urpPackage?.root) {
    throw new Error(`URP package not found under: ${pipelineContext.projectRoot}`);
  }
  const corePackage = getGeneratedPipelinePackage(pipelineContext.packages, "CORE");
  if (!corePackage?.root) {
    throw new Error(`SRP Core package not found under: ${pipelineContext.projectRoot}`);
  }

  const urpRoot = urpPackage.root;
  const coreRoot = corePackage.root;
  const urpVersion = urpPackage.version;
  const coreVersion = corePackage.version;
  const urpDirName = pipelineContext.versionDirName;
  const versionRoot = path.join(repoRoot, ...pipelineConfig.generatedRoot.split("/"), urpDirName);
  const outputDir = args.outputDir?.trim()
    ? path.resolve(args.outputDir)
    : path.join(versionRoot, "symbols");
  await ensureDir(outputDir);

  const scanRoots = [];
  for (const sub of urpPackage.sourceSubdirs || []) {
    scanRoots.push(path.join(urpRoot, sub));
  }
  for (const sub of corePackage.sourceSubdirs || []) {
    scanRoots.push(path.join(coreRoot, sub));
  }

  const files = await getHlslFiles(scanRoots);
  const functions = [];
  const structs = [];
  const macros = [];
  const includes = [];

  for (const filePath of files) {
    // eslint-disable-next-line no-await-in-loop
    const raw = await fs.readFile(filePath, "utf8");
    const lines = raw.split(/\r?\n/);
    const extension = path.extname(filePath).toLowerCase();
    const parseMask = getParseLineMask(lines, extension);
    const fileAlias = convertSourcePathToAlias(filePath, { urpRoot, coreRoot });

    for (let idx = 0; idx < lines.length; idx += 1) {
      if (!parseMask[idx]) {
        continue;
      }

      const line = lines[idx];
      const includeMatch = /^\s*#\s*(include|include_with_pragmas)\s+"([^"]+)"/.exec(line);
      if (includeMatch) {
        includes.push({
          name: includeMatch[2],
          kind: includeMatch[1] === "include_with_pragmas" ? "IncludeWithPragmas" : "Include",
          file: fileAlias,
          line: idx + 1,
        });
      }

      const macroMatch = /^\s*#\s*define\s+([A-Za-z_]\w*)\b(.*)$/.exec(line);
      if (macroMatch) {
        macros.push({
          name: macroMatch[1],
          kind: /^\s*\(/.test(macroMatch[2]) ? "FunctionLike" : "ObjectLike",
          file: fileAlias,
          line: idx + 1,
        });
      }
    }

    let inStruct = false;
    let structName = "";
    let structLine = 0;
    let structDepth = 0;
    let structFields = [];
    for (let idx = 0; idx < lines.length; idx += 1) {
      const line = lines[idx];
      const trim = line.trim();

      if (!inStruct) {
        if (!parseMask[idx]) {
          continue;
        }
        const structMatch = /^\s*struct\s+([A-Za-z_]\w*)\b/.exec(trim);
        if (!structMatch) {
          continue;
        }
        if (/;\s*$/.test(trim) && !/\{/.test(trim)) {
          continue;
        }

        structName = structMatch[1];
        structLine = idx + 1;
        structDepth = (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
        structFields = [];
        inStruct = true;
        continue;
      }

      structDepth += (line.match(/\{/g) || []).length - (line.match(/\}/g) || []).length;
      if (structDepth >= 1) {
        const fieldLine = stripLineComment(line).trim();
        if (fieldLine && !/^(#|\/\/)/.test(fieldLine) && /;\s*$/.test(fieldLine)) {
          structFields.push(fieldLine.replace(/;\s*$/, "").trim());
        }
      }
      if (structDepth <= 0) {
        structs.push({
          name: structName,
          file: fileAlias,
          line: structLine,
          fields: [...structFields],
        });
        inStruct = false;
      }
    }

    for (let idx = 0; idx < lines.length; idx += 1) {
      if (!parseMask[idx]) {
        continue;
      }
      const parsed = tryParseFunctionDefinitionAt(lines, idx);
      if (!parsed) {
        continue;
      }
      functions.push({
        name: parsed.name,
        returnType: parsed.returnType,
        params: parsed.params,
        signature: parsed.signature,
        file: fileAlias,
        line: idx + 1,
      });
      if (parsed.endIndex > idx) {
        idx = parsed.endIndex;
      }
    }
  }

  const now = formatLocalDate();
  const meta = [
    `- 생성일: ${now}`,
    `- URP 버전: "${urpVersion}"`,
    `- Core 버전: "${coreVersion}"`,
    `- URP 소스: \`${convertSourcePathToAlias(urpRoot, { urpRoot, coreRoot })}\``,
    `- Core 소스: \`${convertSourcePathToAlias(coreRoot, { urpRoot, coreRoot })}\``,
    `- Code Browser: \`${pipelineConfig.generatedRoot}/${urpDirName}/code/index.md\``,
  ];

  const functionsOut = path.join(outputDir, "functions.md");
  const structsOut = path.join(outputDir, "structs.md");
  const macrosOut = path.join(outputDir, "macros.md");
  const includesOut = path.join(outputDir, "includes.md");
  const filesOut = path.join(outputDir, "files.md");
  const shaderFilesOut = path.join(outputDir, "shader-files.md");
  const computeFilesOut = path.join(outputDir, "compute-files.md");

  const functionsMd = [];
  functionsMd.push("---");
  functionsMd.push('title: "URP HLSL Functions Index"');
  functionsMd.push(`description: "Unity ${urpDirName} URP/Core HLSL 함수 시그니처/정의 위치 모음."`);
  functionsMd.push("---");
  functionsMd.push("");
  functionsMd.push("# URP HLSL Functions Index");
  functionsMd.push("");
  functionsMd.push(...meta);
  functionsMd.push("");
  functionsMd.push("## Index");
  functionsMd.push("");
  functionsMd.push("| Name | Return | Params | File | Line |");
  functionsMd.push("|---|---|---|---|---:|");
  for (const row of [...functions].sort(compareByNameFileLine)) {
    functionsMd.push(
      `| [\`${row.name}\`](${getCodeSymbolLink(row.file, functionsOut, versionRoot, "fn", row.name, row.line)}) | \`${row.returnType}\` | \`${row.params}\` | [\`${row.file}\`](${getCodeFileLink(row.file, functionsOut, versionRoot)}) | [${row.line}](${getCodeFileLink(row.file, functionsOut, versionRoot)}#code) |`,
    );
  }
  functionsMd.push("");
  functionsMd.push("> NOTE: 자동 생성 파일입니다. 정의/시그니처의 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.");
  await fs.writeFile(functionsOut, `${functionsMd.join("\n")}\n`, "utf8");

  const structsMd = [];
  structsMd.push("---");
  structsMd.push('title: "URP HLSL Structs Index"');
  structsMd.push(`description: "Unity ${urpDirName} URP/Core HLSL 구조체 정의/필드 목록 모음."`);
  structsMd.push("---");
  structsMd.push("");
  structsMd.push("# URP HLSL Structs Index");
  structsMd.push("");
  structsMd.push(...meta);
  structsMd.push("");
  structsMd.push("## Index");
  structsMd.push("");
  structsMd.push("| Name | Fields | File | Line |");
  structsMd.push("|---|---:|---|---:|");
  for (const row of [...structs].sort(compareByNameFileLine)) {
    structsMd.push(
      `| [\`${row.name}\`](${getCodeSymbolLink(row.file, structsOut, versionRoot, "st", row.name, row.line)}) | ${row.fields.length} | [\`${row.file}\`](${getCodeFileLink(row.file, structsOut, versionRoot)}) | ${row.line} |`,
    );
  }
  structsMd.push("");
  structsMd.push("## Fields");
  structsMd.push("");
  for (const row of [...structs].sort(compareByNameFileLine)) {
    structsMd.push(`### [\`${row.name}\`](${getCodeSymbolLink(row.file, structsOut, versionRoot, "st", row.name, row.line)})`);
    structsMd.push("");
    structsMd.push(`- 정의: \`${row.file}:${row.line}\``);
    structsMd.push(`- 필드 수: ${row.fields.length}`);
    structsMd.push("");
    for (const field of row.fields) {
      structsMd.push(`- \`${field}\``);
    }
    structsMd.push("");
  }
  structsMd.push("> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.");
  await fs.writeFile(structsOut, `${structsMd.join("\n")}\n`, "utf8");

  const macrosMd = [];
  macrosMd.push("---");
  macrosMd.push('title: "URP HLSL Macros Index"');
  macrosMd.push(`description: "Unity ${urpDirName} URP/Core HLSL 매크로(#define) 정의 모음."`);
  macrosMd.push("---");
  macrosMd.push("");
  macrosMd.push("# URP HLSL Macros Index");
  macrosMd.push("");
  macrosMd.push(...meta);
  macrosMd.push("");
  macrosMd.push("| Name | Kind | File | Line |");
  macrosMd.push("|---|---|---|---:|");
  for (const row of [...macros].sort(compareByNameFileLine)) {
    macrosMd.push(
      `| [\`${row.name}\`](${getCodeSymbolLink(row.file, macrosOut, versionRoot, "mc", row.name, row.line)}) | \`${row.kind}\` | [\`${row.file}\`](${getCodeFileLink(row.file, macrosOut, versionRoot)}) | ${row.line} |`,
    );
  }
  macrosMd.push("");
  macrosMd.push("> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.");
  await fs.writeFile(macrosOut, `${macrosMd.join("\n")}\n`, "utf8");

  const includesMd = [];
  includesMd.push("---");
  includesMd.push('title: "URP HLSL Includes Index"');
  includesMd.push(`description: "Unity ${urpDirName} URP/Core HLSL include 지시문(#include/#include_with_pragmas) 모음."`);
  includesMd.push("---");
  includesMd.push("");
  includesMd.push("# URP HLSL Includes Index");
  includesMd.push("");
  includesMd.push(...meta);
  includesMd.push("");
  includesMd.push("| Include | Kind | File | Line |");
  includesMd.push("|---|---|---|---:|");
  for (const row of [...includes].sort(compareByNameFileLine)) {
    includesMd.push(
      `| [\`${row.name}\`](${getCodeSymbolLink(row.file, includesOut, versionRoot, "in", row.name, row.line)}) | \`${row.kind}\` | [\`${row.file}\`](${getCodeFileLink(row.file, includesOut, versionRoot)}) | ${row.line} |`,
    );
  }
  includesMd.push("");
  includesMd.push("> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.");
  await fs.writeFile(includesOut, `${includesMd.join("\n")}\n`, "utf8");

  const fileGroups = new Map();
  for (const row of functions) {
    addToFileGroup(fileGroups, row.file).functions.push(row);
  }
  for (const row of structs) {
    addToFileGroup(fileGroups, row.file).structs.push(row);
  }
  for (const row of macros) {
    addToFileGroup(fileGroups, row.file).macros.push(row);
  }
  for (const row of includes) {
    addToFileGroup(fileGroups, row.file).includes.push(row);
  }

  const sortedGroups = [...fileGroups.values()].sort((a, b) => a.file.localeCompare(b.file));
  const shaderGroups = sortedGroups.filter((group) => /\.shader$/i.test(group.file));
  const computeGroups = sortedGroups.filter((group) => /\.compute$/i.test(group.file));

  function buildFileIndexDoc(title, description, outPath, groups, emptyLabel) {
    const md = [];
    md.push("---");
    md.push(`title: "${title}"`);
    md.push(`description: "${description}"`);
    md.push("---");
    md.push("");
    md.push(`# ${title}`);
    md.push("");
    md.push(...meta);
    md.push("");
    md.push("| File | Functions | Structs | Macros | Includes |");
    md.push("|---|---:|---:|---:|---:|");
    for (const group of groups) {
      md.push(
        `| [\`${group.file}\`](${getCodeFileLink(group.file, outPath, versionRoot)}) | ${group.functions.length} | ${group.structs.length} | ${group.macros.length} | ${group.includes.length} |`,
      );
    }
    md.push("");
    md.push("## Details");
    md.push("");
    if (groups.length === 0 && emptyLabel) {
      md.push(emptyLabel);
      md.push("");
    }
    for (const group of groups) {
      md.push(`### [\`${group.file}\`](${getCodeFileLink(group.file, outPath, versionRoot)})`);
      md.push("");
      if (group.functions.length > 0) {
        md.push("**Functions**");
        for (const row of [...group.functions].sort(compareByNameFileLine)) {
          md.push(
            `- [\`${row.returnType} ${row.name}(...)\`](${getCodeSymbolLink(row.file, outPath, versionRoot, "fn", row.name, row.line)}) — line ${row.line}`,
          );
        }
        md.push("");
      }
      if (group.structs.length > 0) {
        md.push("**Structs**");
        for (const row of [...group.structs].sort(compareByNameFileLine)) {
          md.push(
            `- [\`${row.name}\`](${getCodeSymbolLink(row.file, outPath, versionRoot, "st", row.name, row.line)}) — line ${row.line}`,
          );
        }
        md.push("");
      }
      if (group.macros.length > 0) {
        md.push("**Macros**");
        for (const row of [...group.macros].sort(compareByNameFileLine)) {
          md.push(
            `- [\`${row.name}\`](${getCodeSymbolLink(row.file, outPath, versionRoot, "mc", row.name, row.line)}) — line ${row.line}`,
          );
        }
        md.push("");
      }
      if (group.includes.length > 0) {
        md.push("**Includes**");
        for (const row of [...group.includes].sort(compareByNameFileLine)) {
          md.push(
            `- [\`${row.name}\`](${getCodeSymbolLink(row.file, outPath, versionRoot, "in", row.name, row.line)}) — line ${row.line} (${row.kind})`,
          );
        }
        md.push("");
      }
    }
    md.push("> NOTE: 자동 생성 파일입니다. 최종 판단은 로컬 URP/Core 소스를 기준으로 하세요.");
    return md;
  }

  const filesMd = buildFileIndexDoc(
    "URP HLSL Files Index",
    `Unity ${urpDirName} URP/Core HLSL 파일별 심볼(함수/구조체/매크로/include) 인덱스.`,
    filesOut,
    sortedGroups,
    "",
  );
  await fs.writeFile(filesOut, `${filesMd.join("\n")}\n`, "utf8");

  const shaderFilesMd = buildFileIndexDoc(
    "URP Shader Files Index",
    `Unity ${urpDirName} URP/Core .shader 파일별 심볼(함수/구조체/매크로/include) 인덱스.`,
    shaderFilesOut,
    shaderGroups,
    "_No `.shader` files indexed._",
  );
  await fs.writeFile(shaderFilesOut, `${shaderFilesMd.join("\n")}\n`, "utf8");

  const computeFilesMd = buildFileIndexDoc(
    "URP Compute Files Index",
    `Unity ${urpDirName} URP/Core .compute 파일별 심볼(함수/구조체/매크로/include) 인덱스.`,
    computeFilesOut,
    computeGroups,
    "_No `.compute` files indexed._",
  );
  await fs.writeFile(computeFilesOut, `${computeFilesMd.join("\n")}\n`, "utf8");

  process.stdout.write("Wrote:\n");
  process.stdout.write(` - ${functionsOut}\n`);
  process.stdout.write(` - ${structsOut}\n`);
  process.stdout.write(` - ${macrosOut}\n`);
  process.stdout.write(` - ${includesOut}\n`);
  process.stdout.write(` - ${filesOut}\n`);
  process.stdout.write(` - ${shaderFilesOut}\n`);
  process.stdout.write(` - ${computeFilesOut}\n`);
}

main().catch((error) => {
  process.stderr.write(`[generate-urp-hlsl-symbol-index] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
