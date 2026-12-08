#!/usr/bin/env node
// Unity 에디터에 내장된 SRP 패키지에서 셰이더 소스만 골라 repo의 Packages/로 동기화한다.
// 절차 문서: docs/guides/UNITY_PACKAGE_UPDATE.md
//
// 사용법:
//   node tools/sync-unity-packages.mjs --editor "D:/Files/Unity/Unity Editor/6000.6.8f1"
//   node tools/sync-unity-packages.mjs --editor <에디터 루트> --dry-run
//
// 동작:
//   1. <에디터>/Editor/Data/Resources/PackageManager/BuiltInPackages/<패키지>에서 원본을 찾는다.
//   2. Packages/<패키지>를 지우고, SYNC_ENTRIES에 적힌 경로만 복사한다(.meta 제외).
//   3. 에디터 내장 CGIncludes(<에디터>/Editor/Data/Resources/CGIncludes)의 .cginc·.hlsl을
//      Packages/unity-builtin-cgincludes로 복사한다(<BUILTIN>). 패키지 파일처럼 분석하고 /builtin/ 페이지를 만든다.
//   4. Packages/UNITY_PACKAGE_SOURCE.json에 에디터 버전, 패키지 버전, sha1, 파일 수를 기록한다.

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

// name + optional per-package entries (defaults to SYNC_ENTRIES)
const PACKAGES = [
  // shaderOnly: folders copied with shader sources only (no C#), e.g. Runtime/Utilities/Blit.hlsl
  { name: "com.unity.render-pipelines.core", shaderOnly: ["Runtime"] },
  { name: "com.unity.render-pipelines.universal", shaderOnly: ["Runtime"] },
  // generated shader options (MAX_VISIBLE_LIGHT_COUNT_*, USE_DYNAMIC_BRANCH_FOG_KEYWORD) included by URP
  { name: "com.unity.render-pipelines.universal-config", entries: ["Runtime/ShaderConfig.cs.hlsl", "package.json", "LICENSE.md", "CHANGELOG.md"] },
];

// 패키지 안에서 가져올 경로. 디렉터리는 하위 전체를 복사한다.
const SYNC_ENTRIES = [
  "ShaderLibrary",
  "Shaders",
  "package.json",
  "LICENSE.md",
  "CHANGELOG.md",
  "THIRD PARTY NOTICES.md",
  "Third Party Notices.md",
];

// 에디터 내장 CGIncludes: include 대상 연결 전용(plan Phase 3 결정). .glslinc는 HLSL include가 아니라 제외.
const BUILTIN_INCLUDES = {
  source: "Editor/Data/Resources/CGIncludes",
  dest: "unity-builtin-cgincludes",
  extensions: new Set([".cginc", ".hlsl"]),
};

const EXCLUDED_EXTENSIONS = new Set([".meta"]);
const SHADER_EXTENSIONS = new Set([".hlsl", ".hlsli", ".cginc", ".shader", ".compute"]);

function parseArgs(argv) {
  const args = { editor: "", dryRun: false };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--editor") args.editor = argv[++i] || "";
    else if (token === "--dry-run") args.dryRun = true;
    else if (token === "--help" || token === "-h") args.help = true;
    else throw new Error(`알 수 없는 인자: ${token}`);
  }
  return args;
}

async function exists(target) {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
}

async function readEditorVersion(editorRoot) {
  // 폴더 이름이 곧 버전(예: 6000.6.8f1)인 Unity Hub 설치 규칙을 따른다.
  return path.basename(path.resolve(editorRoot));
}

async function collectFiles(srcRoot, relEntry) {
  const out = [];
  const abs = path.join(srcRoot, relEntry);
  if (!(await exists(abs))) return out;
  const stat = await fs.stat(abs);
  if (stat.isFile()) {
    if (!EXCLUDED_EXTENSIONS.has(path.extname(abs).toLowerCase())) out.push(relEntry);
    return out;
  }
  const walk = async (dirRel) => {
    const entries = await fs.readdir(path.join(srcRoot, dirRel), { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const childRel = path.join(dirRel, entry.name);
      if (entry.isDirectory()) {
        await walk(childRel);
      } else if (entry.isFile() && !EXCLUDED_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
        out.push(childRel);
      }
    }
  };
  await walk(relEntry);
  return out;
}

function countByExtension(files) {
  const counts = {};
  for (const file of files) {
    const ext = path.extname(file).toLowerCase() || "(none)";
    counts[ext] = (counts[ext] || 0) + 1;
  }
  return Object.fromEntries(Object.entries(counts).sort(([a], [b]) => a.localeCompare(b)));
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || !args.editor) {
    process.stdout.write("usage: node tools/sync-unity-packages.mjs --editor <Unity 에디터 루트> [--dry-run]\n");
    process.exitCode = args.help ? 0 : 1;
    return;
  }

  const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const builtInRoot = path.join(path.resolve(args.editor), "Editor", "Data", "Resources", "PackageManager", "BuiltInPackages");
  if (!(await exists(builtInRoot))) {
    throw new Error(`BuiltInPackages 폴더가 없습니다: ${builtInRoot}`);
  }

  const editorVersion = await readEditorVersion(args.editor);
  const report = {
    syncedAt: new Date().toISOString(),
    editorVersion,
    source: "Editor/Data/Resources/PackageManager/BuiltInPackages",
    syncEntries: SYNC_ENTRIES,
    packages: [],
  };

  for (const { name: packageName, entries, shaderOnly } of PACKAGES) {
    const srcRoot = path.join(builtInRoot, packageName);
    if (!(await exists(path.join(srcRoot, "package.json")))) {
      throw new Error(`패키지를 찾을 수 없습니다: ${srcRoot}`);
    }
    const packageJson = JSON.parse(await fs.readFile(path.join(srcRoot, "package.json"), "utf8"));
    const sha1Path = `${srcRoot}.sha1`;
    const sha1 = (await exists(sha1Path)) ? (await fs.readFile(sha1Path, "utf8")).trim() : null;

    const files = [];
    for (const entry of entries ?? SYNC_ENTRIES) {
      files.push(...(await collectFiles(srcRoot, entry)));
    }
    for (const entry of shaderOnly ?? []) {
      files.push(...(await collectFiles(srcRoot, entry)).filter((rel) => SHADER_EXTENSIONS.has(path.extname(rel).toLowerCase())));
    }

    const destRoot = path.join(repoRoot, "Packages", packageName);
    if (!args.dryRun) {
      await fs.rm(destRoot, { recursive: true, force: true });
      for (const rel of files) {
        const dest = path.join(destRoot, rel);
        await fs.mkdir(path.dirname(dest), { recursive: true });
        await fs.copyFile(path.join(srcRoot, rel), dest);
      }
    }

    const entry = {
      name: packageName,
      version: packageJson.version,
      unity: packageJson.unity || null,
      unityRelease: packageJson.unityRelease || null,
      sha1,
      fileCount: files.length,
      filesByExtension: countByExtension(files),
    };
    report.packages.push(entry);
    process.stdout.write(`[sync-unity-packages] ${packageName}@${entry.version} files=${entry.fileCount}${args.dryRun ? " (dry-run)" : ""}\n`);
  }

  const builtInIncludesRoot = path.join(path.resolve(args.editor), ...BUILTIN_INCLUDES.source.split("/"));
  if (!(await exists(builtInIncludesRoot))) {
    throw new Error(`CGIncludes 폴더가 없습니다: ${builtInIncludesRoot}`);
  }
  const builtInIncludeFiles = (await collectFiles(builtInIncludesRoot, ""))
    .filter((rel) => BUILTIN_INCLUDES.extensions.has(path.extname(rel).toLowerCase()));
  const builtInIncludesDest = path.join(repoRoot, "Packages", BUILTIN_INCLUDES.dest);
  if (!args.dryRun) {
    await fs.rm(builtInIncludesDest, { recursive: true, force: true });
    for (const rel of builtInIncludeFiles) {
      const dest = path.join(builtInIncludesDest, rel);
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.copyFile(path.join(builtInIncludesRoot, rel), dest);
    }
  }
  report.builtinIncludes = {
    source: BUILTIN_INCLUDES.source,
    dest: `Packages/${BUILTIN_INCLUDES.dest}`,
    fileCount: builtInIncludeFiles.length,
    filesByExtension: countByExtension(builtInIncludeFiles),
  };
  process.stdout.write(`[sync-unity-packages] builtin CGIncludes files=${builtInIncludeFiles.length}${args.dryRun ? " (dry-run)" : ""}
`);

  if (!args.dryRun) {
    await fs.writeFile(
      path.join(repoRoot, "Packages", "UNITY_PACKAGE_SOURCE.json"),
      `${JSON.stringify(report, null, 2)}\n`,
      "utf8",
    );
  }
  process.stdout.write(`[sync-unity-packages] editor=${editorVersion} done\n`);
}

main().catch((error) => {
  process.stderr.write(`[sync-unity-packages] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
