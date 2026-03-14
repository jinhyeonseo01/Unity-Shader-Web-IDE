import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectUnityLanguageCatalog } from "./collect-unity-language-catalog.mjs";
import { HLSL_INTRINSIC_NAMES } from "./_lib/hlsl-intrinsics.mjs";
import {
  extractSameLineCallEvidence,
  isCallableSymbolKind,
  normalizeCallableTypeName,
  selectBestCallableCandidate,
} from "../src/scripts/shader-viewer-v2/shared/callable-ranking-core.js";

const SCHEMA_VERSION = "4.0";
const DEFAULT_CHUNK_TARGET_BYTES = 1024 * 1024;
const CHUNK_TARGET_BYTES = Number.isInteger(Number(process.env.SHADER_VIEWER_V2_CHUNK_TARGET_BYTES))
  && Number(process.env.SHADER_VIEWER_V2_CHUNK_TARGET_BYTES) >= 128 * 1024
  ? Number(process.env.SHADER_VIEWER_V2_CHUNK_TARGET_BYTES)
  : DEFAULT_CHUNK_TARGET_BYTES;
const DOMAIN_KINDS = ["macro", "include", "type", "value"];
const FLOW_CONTROL_KEYWORDS = new Set([
  "if",
  "for",
  "while",
  "switch",
  "case",
  "else",
  "return",
  "break",
  "continue",
  "discard",
  "do",
]);
const TYPE_DECL_SKIP_KEYWORDS = new Set(["struct", "cbuffer", "typedef", "namespace"]);
const FUNCTION_NAME_SKIP_KEYWORDS = new Set(["if", "for", "while", "switch", "case", "return", "catch", "foreach"]);
const HLSL_FUNCTION_QUALIFIERS = new Set([
  "inline",
  "static",
  "const",
  "UNITY_INLINE",
  "UNITY_FORCEINLINE",
  "UNITY_NOINLINE",
  "UNITY_FLATTEN",
  "UNITY_BRANCH",
]);
const IDENTIFIER_SKIP_KEYWORDS = new Set([
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "return",
  "break",
  "continue",
  "discard",
  "do",
  "true",
  "false",
  "defined",
]);
const HLSL_INTRINSIC_NAME_SET = new Set(HLSL_INTRINSIC_NAMES.map((name) => String(name || "").toLowerCase()));

function parseCliArgs(argv) {
  const result = { unityProjectRoot: ".", versionDir: "" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const next = argv[i + 1];
    const consumeNext = () => {
      i += 1;
      return next;
    };
    if (token === "--unity-project-root" || token === "-UnityProjectRoot") {
      result.unityProjectRoot = consumeNext() || ".";
      continue;
    }
    if (token === "--version-dir") {
      result.versionDir = consumeNext() || "";
    }
  }
  return result;
}

function toPosix(value) {
  return String(value || "").replace(/\\/g, "/");
}

function buildLocalBuildVersion(date = new Date()) {
  return date.toISOString();
}

function encodeBuildPathSegment(value) {
  return Buffer.from(String(value || "").trim() || "build", "utf8").toString("base64url");
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function buildStableViewerV2PublishPaths(generatedRoot, versionDir, buildVersion) {
  const versionRoot = path.join(generatedRoot, versionDir);
  const buildSegment = encodeBuildPathSegment(buildVersion);
  const stamp = `${Date.now()}-${process.pid}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    versionRoot,
    liveRoot: path.join(versionRoot, "viewer-v2"),
    stagingRoot: path.join(versionRoot, `viewer-v2.__staging__${stamp}`),
    buildSegment,
    liveBuildRoot: path.join(versionRoot, "viewer-v2", "builds", buildSegment),
    stagingBuildRoot: path.join(versionRoot, `viewer-v2.__staging__${stamp}`, "builds", buildSegment),
  };
}

async function swapPublishedViewerV2Manifest(liveManifestPath, stagedManifestPath) {
  const backupManifestPath = `${liveManifestPath}.__prev__`;
  try {
    if (await exists(backupManifestPath)) {
      await fs.rm(backupManifestPath, { force: true });
    }
    if (await exists(liveManifestPath)) {
      await fs.rename(liveManifestPath, backupManifestPath);
    }
    await fs.rename(stagedManifestPath, liveManifestPath);
  } catch (error) {
    if (!(await exists(liveManifestPath)) && await exists(backupManifestPath)) {
      try {
        await fs.rename(backupManifestPath, liveManifestPath);
      } catch {
        // Preserve original failure; recovery is best-effort only.
      }
    }
    throw error;
  }
  if (await exists(backupManifestPath)) {
    await fs.rm(backupManifestPath, { force: true });
  }
}

async function publishStableViewerV2Root({
  liveRoot,
  liveBuildRoot,
  stagingRoot,
  stagingBuildRoot,
  buildSegment,
  previousBuildVersion,
}) {
  const liveBuildsRoot = path.join(liveRoot, "builds");
  await fs.mkdir(liveBuildsRoot, { recursive: true });
  if (await exists(liveBuildRoot)) {
    await fs.rm(liveBuildRoot, { recursive: true, force: true });
  }
  await fs.cp(stagingBuildRoot, liveBuildRoot, { recursive: true, force: true });
  await swapPublishedViewerV2Manifest(path.join(liveRoot, "manifest.json"), path.join(stagingRoot, "manifest.json"));

  const keepSegments = new Set([buildSegment]);
  if (previousBuildVersion) {
    keepSegments.add(encodeBuildPathSegment(previousBuildVersion));
  }
  if (await exists(liveBuildsRoot)) {
    const entries = await fs.readdir(liveBuildsRoot, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      if (keepSegments.has(entry.name)) continue;
      // eslint-disable-next-line no-await-in-loop
      await fs.rm(path.join(liveBuildsRoot, entry.name), { recursive: true, force: true });
    }
  }
  await fs.rm(stagingRoot, { recursive: true, force: true });
}

function resolveGeneratedPublicPath(generatedRoot, publicPath) {
  const normalized = String(publicPath || "").trim().replace(/^\/+/, "");
  if (!normalized) return null;
  if (!normalized.startsWith("generated/")) return null;
  return path.join(path.resolve(generatedRoot, ".."), normalized);
}

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function dedupeBy(items, keyFn) {
  const out = [];
  const seen = new Set();
  for (const item of items) {
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function symbolSortStable(a, b) {
  return a.fileId.localeCompare(b.fileId, "en", { sensitivity: "base" })
    || (a.range?.start?.line || 0) - (b.range?.start?.line || 0)
    || (a.range?.start?.col || 0) - (b.range?.start?.col || 0)
    || String(a.kind || "").localeCompare(String(b.kind || ""), "en", { sensitivity: "base" })
    || String(a.name || "").localeCompare(String(b.name || ""), "en", { sensitivity: "base" })
    || String(a.symbolId || "").localeCompare(String(b.symbolId || ""), "en", { sensitivity: "base" });
}

function referenceSortStable(a, b) {
  return String(a.symbolId || "").localeCompare(String(b.symbolId || ""), "en", { sensitivity: "base" })
    || String(a.fileId || "").localeCompare(String(b.fileId || ""), "en", { sensitivity: "base" })
    || (a.range?.start?.line || 0) - (b.range?.start?.line || 0)
    || (a.range?.start?.col || 0) - (b.range?.start?.col || 0)
    || String(a.refId || "").localeCompare(String(b.refId || ""), "en", { sensitivity: "base" });
}

function makeRange(startLine, startCol, endLine, endCol) {
  return {
    start: {
      line: Math.max(1, startLine | 0),
      col: Math.max(1, startCol | 0),
    },
    end: {
      line: Math.max(1, endLine | 0),
      col: Math.max(1, endCol | 0),
    },
  };
}

function stripLineComment(line) {
  const idx = String(line || "").indexOf("//");
  return idx >= 0 ? String(line || "").slice(0, idx) : String(line || "");
}

function splitTopLevelCommaSegments(text) {
  const input = String(text || "");
  const segments = [];
  let start = 0;
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  let inString = false;
  let escaped = false;
  let quote = "";
  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === quote) {
        inString = false;
        quote = "";
      }
      continue;
    }
    if (ch === "\"" || ch === "'") {
      inString = true;
      quote = ch;
      escaped = false;
      continue;
    }
    if (ch === "(") {
      paren += 1;
      continue;
    }
    if (ch === ")") {
      paren = Math.max(0, paren - 1);
      continue;
    }
    if (ch === "[") {
      bracket += 1;
      continue;
    }
    if (ch === "]") {
      bracket = Math.max(0, bracket - 1);
      continue;
    }
    if (ch === "{") {
      brace += 1;
      continue;
    }
    if (ch === "}") {
      brace = Math.max(0, brace - 1);
      continue;
    }
    if (ch !== "," || paren > 0 || bracket > 0 || brace > 0) continue;
    segments.push({
      text: input.slice(start, i),
      start,
      end: i,
    });
    start = i + 1;
  }
  segments.push({
    text: input.slice(start),
    start,
    end: input.length,
  });
  return segments;
}

function collectStatement(lines, startLine, endLine) {
  let statement = "";
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const text = stripLineComment(lines[lineNo - 1] || "");
    for (let idx = 0; idx < text.length; idx += 1) {
      const ch = text[idx];
      if (ch === "(") paren += 1;
      else if (ch === ")") paren = Math.max(0, paren - 1);
      else if (ch === "[") bracket += 1;
      else if (ch === "]") bracket = Math.max(0, bracket - 1);
      else if (ch === "{") brace += 1;
      else if (ch === "}") brace = Math.max(0, brace - 1);
      statement += ch;
      if (ch === ";" && paren === 0 && bracket === 0 && brace === 0) {
        return { statement, endLine: lineNo };
      }
    }
    statement += "\n";
  }
  return null;
}

function findNamePosition(lines, startLine, endLine, name) {
  const escaped = String(name || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`\\b${escaped}\\b`);
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const text = stripLineComment(lines[lineNo - 1] || "");
    const match = regex.exec(text);
    if (!match) continue;
    return {
      line: lineNo,
      col: match.index + 1,
    };
  }
  return {
    line: startLine,
    col: 1,
  };
}

function parseVariableDeclarationAtLine(lines, startLine, endLine) {
  const headLine = stripLineComment(lines[startLine - 1] || "");
  const headTrimmed = headLine.trim();
  if (!headTrimmed) return null;
  if (/^#/.test(headTrimmed)) return null;
  if (/^\[/.test(headTrimmed)) return null;
  if (FLOW_CONTROL_KEYWORDS.has(headTrimmed.split(/\s+/)[0])) return null;
  if (TYPE_DECL_SKIP_KEYWORDS.has(headTrimmed.split(/\s+/)[0])) return null;

  const statementResult = collectStatement(lines, startLine, endLine);
  if (!statementResult) return null;
  const statement = statementResult.statement.trim();
  if (!statement.endsWith(";")) return null;

  const noSemicolon = statement.slice(0, -1).trim();
  if (!noSemicolon) return null;
  const declaratorSegments = splitTopLevelCommaSegments(noSemicolon)
    .map((segment) => segment.text.trim())
    .filter(Boolean);
  if (declaratorSegments.length === 0) return null;

  const firstSegment = declaratorSegments[0]
    .replace(/\s*=\s*.+$/, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
    .trim();
  if (!firstSegment || /[()]/.test(firstSegment)) return null;

  const declMatch = /^\s*(.+?)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:\[[^\]]*\])?\s*$/.exec(firstSegment);
  if (!declMatch) return null;
  const typeName = declMatch[1].trim();
  if (!typeName) return null;
  if (FLOW_CONTROL_KEYWORDS.has(typeName.toLowerCase())) return null;

  const names = declaratorSegments
    .map((segment, index) => {
      if (index === 0) return declMatch[2] || "";
      const declarator = segment
        .replace(/\s*=\s*.+$/, "")
        .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
        .trim();
      return /^([A-Za-z_][A-Za-z0-9_]*)/.exec(declarator)?.[1] || "";
    })
    .filter(Boolean)
    .map((name) => {
      const pos = findNamePosition(lines, startLine, statementResult.endLine, name);
      return { name, line: pos.line, col: pos.col };
    });
  if (names.length === 0) return null;

  return {
    typeName,
    names,
    endLine: statementResult.endLine,
  };
}

function parseStructLikeFieldStatement(statement) {
  const trimmed = String(statement || "").trim();
  if (!trimmed) return [];
  if (/^#/.test(trimmed)) return [];
  if (/^(if|for|while|switch|case|else|return|break|continue|discard|do)\b/i.test(trimmed)) return [];
  if (/^(struct|cbuffer|typedef|namespace)\b/i.test(trimmed)) return [];
  if (/\(/.test(trimmed)) return [];

  const fieldMatch = /^\s*(?:\[[^\]]+\]\s*)*([A-Za-z_][A-Za-z0-9_<>\[\]]*(?:\s+[A-Za-z_][A-Za-z0-9_<>\[\]]*)*)\s+(.+?)\s*;\s*$/
    .exec(trimmed);
  if (!fieldMatch) return [];

  const typeName = fieldMatch[1].trim();
  const declarators = splitTopLevelCommaSegments(fieldMatch[2])
    .map((segment) => segment.text.trim())
    .filter(Boolean);
  if (!typeName || declarators.length === 0) return [];

  const parsed = [];
  for (const declaratorRaw of declarators) {
    const declarator = declaratorRaw
      .replace(/\s*=\s*.+$/, "")
      .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
      .trim();
    const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(declarator)?.[1] || "";
    if (!name) continue;
    parsed.push({
      typeName,
      name,
    });
  }
  return parsed;
}

function collectStructLikeFieldsFromText(text) {
  const out = [];
  for (const segment of String(text || "").split(";")) {
    const trimmed = segment.trim();
    if (!trimmed) continue;
    out.push(...parseStructLikeFieldStatement(`${trimmed};`));
  }
  return out;
}

function parseFunctionAtLine(lines, startLine, endLine) {
  const raw = lines[startLine - 1] || "";
  const cleaned = stripLineComment(raw);
  const firstParen = cleaned.indexOf("(");
  if (firstParen < 0) return null;
  const left = cleaned.slice(0, firstParen).trim();
  if (!left || /[=.]/.test(left)) return null;
  const tokens = left.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  const name = tokens[tokens.length - 1];
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return null;
  if (FUNCTION_NAME_SKIP_KEYWORDS.has(name)) return null;

  const signatureLines = [];
  let depth = 0;
  let signatureEndLine = startLine;
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const line = stripLineComment(lines[lineNo - 1] || "");
    signatureLines.push(line);
    depth += (line.match(/\(/g) || []).length;
    depth -= (line.match(/\)/g) || []).length;
    signatureEndLine = lineNo;
    if (depth <= 0) break;
  }
  if (depth > 0) return null;

  const tail = stripLineComment(lines[signatureEndLine - 1] || "");
  const closeIdx = tail.lastIndexOf(")");
  const afterClose = closeIdx >= 0 ? tail.slice(closeIdx + 1) : "";
  if (afterClose.includes(";") && !afterClose.includes("{")) return null;

  let hasBrace = afterClose.includes("{");
  if (!hasBrace) {
    for (let lineNo = signatureEndLine + 1; lineNo <= endLine; lineNo += 1) {
      const next = stripLineComment(lines[lineNo - 1] || "").trim();
      if (!next) continue;
      if (next.startsWith("{")) hasBrace = true;
      break;
    }
  }
  if (!hasBrace) return null;

  const signature = signatureLines.join(" ").replace(/\s+/g, " ").trim();
  const first = signature.indexOf("(");
  const last = signature.lastIndexOf(")");
  const params = first >= 0 && last > first ? signature.slice(first + 1, last).trim() : "";
  const nameCol = cleaned.indexOf(name) + 1;
  let returnTokens = tokens.slice(0, -1);
  while (returnTokens.length > 1 && HLSL_FUNCTION_QUALIFIERS.has(returnTokens[0])) {
    returnTokens = returnTokens.slice(1);
  }
  const returnType = returnTokens.join(" ").trim();
  return {
    name,
    nameCol,
    nameLine: startLine,
    signature,
    signatureEndLine,
    params,
    returnType,
  };
}

function parseFunctionParams(lines, fn) {
  const out = [];
  for (const segment of splitTopLevelCommaSegments(fn.params)) {
    let raw = segment.text.trim();
    if (!raw || raw === "void") continue;
    raw = raw
      .replace(/^\s*(?:\[[^\]]+\]\s*)+/g, "")
      .replace(/\s*=\s*.+$/, "")
      .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/, "")
      .trim();
    if (!raw || raw === "void") continue;
    const nameMatch = /([A-Za-z_][A-Za-z0-9_]*)\s*(?:\[[^\]]*\]\s*)?$/.exec(raw);
    if (!nameMatch) continue;
    const paramName = nameMatch[1];
    const typeName = raw.slice(0, nameMatch.index).trim();
    if (!typeName) continue;
    const found = findNamePosition(lines, fn.nameLine, fn.signatureEndLine, paramName);
    out.push({
      name: paramName,
      typeName,
      line: found.line,
      col: found.col,
    });
  }
  return out;
}

function countBraces(line) {
  let open = 0;
  let close = 0;
  for (const ch of String(line || "")) {
    if (ch === "{") open += 1;
    if (ch === "}") close += 1;
  }
  return { open, close };
}

function generatedSymbolId(kind, fileId, line, col, name) {
  return `symv2gen:${kind}:${fileId}:${line}:${col}:${name}`;
}

function findBraceBlockEnd(lines, startLine, lineEnd) {
  let blockEnd = startLine;
  let depth = 0;
  for (let lineNo = startLine; lineNo <= lineEnd; lineNo += 1) {
    const segment = stripLineComment(lines[lineNo - 1] || "");
    depth += (segment.match(/\{/g) || []).length;
    depth -= (segment.match(/\}/g) || []).length;
    if (depth <= 0 && lineNo > startLine) {
      blockEnd = lineNo;
      break;
    }
  }
  return blockEnd;
}

function emitStructLikeFields({
  fileId,
  lines,
  lineStart,
  lineEnd,
  scopeId,
  containerSymbolId,
  symbolSink,
}) {
  for (let fieldLine = lineStart; fieldLine <= lineEnd; fieldLine += 1) {
    const parsedFields = collectStructLikeFieldsFromText(stripLineComment(lines[fieldLine - 1] || ""));
    for (const field of parsedFields) {
      const fieldCol = Math.max(1, (lines[fieldLine - 1] || "").indexOf(field.name) + 1);
      symbolSink.push({
        symbolId: generatedSymbolId("field", fileId, fieldLine, fieldCol, field.name),
        symbolKey: `field:${fileId}:${containerSymbolId}:${field.name}:${fieldLine}`,
        fileId,
        kind: "field",
        name: field.name,
        range: makeRange(fieldLine, fieldCol, fieldLine, fieldCol + field.name.length),
        detail: field.typeName,
        scopeId,
        containerSymbolId,
        sourceKind: "generated",
        branchState: "unknown",
      });
    }
  }
}

function emitStructLikeBlock({
  kind,
  detail,
  fileId,
  lines,
  lineNo,
  lineEnd,
  name,
  col,
  rootScopeId,
  symbolSink,
  scopeSink,
}) {
  const blockEnd = findBraceBlockEnd(lines, lineNo, lineEnd);
  const symbolId = generatedSymbolId(kind, fileId, lineNo, col, name);
  const scopeId = `scope:${kind}:${fileId}:${lineNo}`;
  symbolSink.push({
    symbolId,
    symbolKey: `${kind}:${fileId}:${name}:${lineNo}`,
    fileId,
    kind,
    name,
    range: makeRange(lineNo, col, blockEnd, (lines[blockEnd - 1] || "").length + 1),
    detail,
    scopeId,
    sourceKind: "generated",
    branchState: "unknown",
  });
  scopeSink.push({
    scopeId,
    fileId,
    parentScopeId: rootScopeId,
    startLine: lineNo,
    endLine: blockEnd,
    kind,
  });
  emitStructLikeFields({
    fileId,
    lines,
    lineStart: lineNo + 1,
    lineEnd: blockEnd,
    scopeId,
    containerSymbolId: symbolId,
    symbolSink,
  });
  return blockEnd;
}

function parseHlslRegionSymbols(params) {
  const {
    fileId,
    lines,
    lineStart,
    lineEnd,
    rootScopeId,
    symbolSink,
    scopeSink,
  } = params;
  let i = lineStart;
  let activeFunctionBodyEnd = lineStart - 1;
  while (i <= lineEnd) {
    const lineRaw = lines[i - 1] || "";
    const line = stripLineComment(lineRaw);
    const trimmed = line.trim();
    if (!trimmed) {
      i += 1;
      continue;
    }

    const includeMatch = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
    if (includeMatch) {
      const literal = (includeMatch[1] || includeMatch[2] || "").trim();
      if (literal) {
        const col = line.indexOf(literal) + 1;
        symbolSink.push({
          symbolId: generatedSymbolId("include", fileId, i, col, literal),
          symbolKey: `include:${fileId}:${literal}`,
          fileId,
          kind: "include",
          name: literal,
          range: makeRange(i, col, i, col + literal.length),
          detail: "include",
          scopeId: rootScopeId,
          sourceKind: "generated",
          branchState: "unknown",
        });
      }
      i += 1;
      continue;
    }

    const defineMatch = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (defineMatch) {
      const name = defineMatch[1];
      const col = line.indexOf(name) + 1;
      symbolSink.push({
        symbolId: generatedSymbolId("macro", fileId, i, col, name),
        symbolKey: `macro:${fileId}:${name}`,
        fileId,
        kind: "macro",
        name,
        range: makeRange(i, col, i, col + name.length),
        detail: "#define macro",
        signature: trimmed,
        signatureHash: hashString(trimmed),
        hover: trimmed,
        scopeId: rootScopeId,
        sourceKind: "generated",
        branchState: "unknown",
      });
      i += 1;
      continue;
    }

    const structMatch = /^\s*struct\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (structMatch) {
      const name = structMatch[1];
      const col = line.indexOf(name) + 1;
      const blockEnd = emitStructLikeBlock({
        kind: "struct",
        detail: "Struct",
        fileId,
        lines,
        lineNo: i,
        lineEnd,
        name,
        col,
        rootScopeId,
        symbolSink,
        scopeSink,
      });
      i = blockEnd + 1;
      continue;
    }

    const cbufferMatch = /^\s*cbuffer\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (cbufferMatch) {
      const name = cbufferMatch[1];
      const col = line.indexOf(name) + 1;
      const blockEnd = emitStructLikeBlock({
        kind: "cbuffer",
        detail: "Constant buffer",
        fileId,
        lines,
        lineNo: i,
        lineEnd,
        name,
        col,
        rootScopeId,
        symbolSink,
        scopeSink,
      });
      i = blockEnd + 1;
      continue;
    }

    const fn = parseFunctionAtLine(lines, i, lineEnd);
    if (fn) {
      const fnSymbolId = generatedSymbolId("function", fileId, fn.nameLine, fn.nameCol, fn.name);
      const fnScopeId = `scope:function:${fileId}:${fn.nameLine}:${fn.name}`;
      symbolSink.push({
        symbolId: fnSymbolId,
        symbolKey: `function:${fileId}:${fn.name}:${String(fn.signature || "").trim()}`,
        fileId,
        kind: "function",
        name: fn.name,
        range: makeRange(fn.nameLine, fn.nameCol, fn.nameLine, fn.nameCol + fn.name.length),
        detail: fn.returnType || "Function",
        signature: fn.signature,
        scopeId: fnScopeId,
        overloadGroupId: `ovl:${fileId}:${fn.name}`,
        signatureHash: hashString(fn.signature || `${fn.name}()`),
        sourceKind: "generated",
        branchState: "unknown",
      });
      scopeSink.push({
        scopeId: fnScopeId,
        fileId,
        parentScopeId: rootScopeId,
        startLine: fn.nameLine,
        endLine: fn.signatureEndLine,
        kind: "function",
      });
      for (const param of parseFunctionParams(lines, fn)) {
        symbolSink.push({
          symbolId: generatedSymbolId("parameter", fileId, param.line, param.col, param.name),
          symbolKey: `parameter:${fileId}:${fn.name}:${param.name}:${param.line}`,
          fileId,
          kind: "parameter",
          name: param.name,
          range: makeRange(param.line, param.col, param.line, param.col + param.name.length),
          detail: param.typeName,
          scopeId: fnScopeId,
          containerSymbolId: fnSymbolId,
          sourceKind: "generated",
          branchState: "unknown",
        });
      }

      let blockDepth = 0;
      let blockStarted = false;
      let fnEndLine = fn.signatureEndLine;
      for (let lineNo = fn.signatureEndLine; lineNo <= lineEnd; lineNo += 1) {
        const braces = countBraces(stripLineComment(lines[lineNo - 1] || ""));
        if (braces.open > 0) blockStarted = true;
        blockDepth += braces.open;
        blockDepth -= braces.close;
        if (blockStarted && blockDepth <= 0) {
          fnEndLine = lineNo;
          break;
        }
      }
      const fnScope = scopeSink.find((scope) => scope.scopeId === fnScopeId);
      if (fnScope) fnScope.endLine = fnEndLine;
      activeFunctionBodyEnd = Math.max(activeFunctionBodyEnd, fnEndLine);

      let localLine = fn.signatureEndLine + 1;
      while (localLine <= fnEndLine) {
        const localDecl = parseVariableDeclarationAtLine(lines, localLine, fnEndLine);
        if (!localDecl) {
          localLine += 1;
          continue;
        }
        for (const decl of localDecl.names) {
          symbolSink.push({
            symbolId: generatedSymbolId("variable", fileId, decl.line, decl.col, decl.name),
            symbolKey: `variable:${fileId}:${decl.name}:${decl.line}:${decl.col}`,
            fileId,
            kind: "variable",
            name: decl.name,
            range: makeRange(decl.line, decl.col, decl.line, decl.col + decl.name.length),
            detail: localDecl.typeName,
            scopeId: fnScopeId,
            containerSymbolId: fnSymbolId,
            sourceKind: "generated",
            branchState: "unknown",
          });
        }
        localLine = Math.max(localLine + 1, localDecl.endLine + 1);
      }
      i = Math.max(i + 1, fn.signatureEndLine + 1);
      continue;
    }

    if (i > activeFunctionBodyEnd) {
      const globalDecl = parseVariableDeclarationAtLine(lines, i, lineEnd);
      if (globalDecl) {
        for (const decl of globalDecl.names) {
          symbolSink.push({
            symbolId: generatedSymbolId("variable", fileId, decl.line, decl.col, decl.name),
            symbolKey: `variable:${fileId}:${decl.name}:${decl.line}:${decl.col}`,
            fileId,
            kind: "variable",
            name: decl.name,
            range: makeRange(decl.line, decl.col, decl.line, decl.col + decl.name.length),
            detail: globalDecl.typeName,
            scopeId: rootScopeId,
            sourceKind: "generated",
            branchState: "unknown",
          });
        }
        i = globalDecl.endLine + 1;
        continue;
      }
    }

    i += 1;
  }
}

function extractIdentifiers(line) {
  const cleaned = stripLineComment(line);
  const out = [];
  const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
  let match = null;
  while ((match = regex.exec(cleaned)) !== null) {
    out.push({
      name: match[0],
      startCol: match.index + 1,
      endCol: match.index + match[0].length + 1,
    });
  }
  return out;
}

function findInnermostScope(localScopes, line) {
  let best = null;
  for (const scope of localScopes) {
    if (line < scope.startLine || line > scope.endLine) continue;
    if (!best) {
      best = scope;
      continue;
    }
    const bestSpan = Math.max(1, best.endLine - best.startLine);
    const span = Math.max(1, scope.endLine - scope.startLine);
    if (span < bestSpan) best = scope;
  }
  return best;
}

function collectScopeChain(localScopes, scopeId) {
  if (!scopeId) return [];
  const byId = new Map(localScopes.map((scope) => [scope.scopeId, scope]));
  const out = [];
  let cursor = scopeId;
  while (cursor) {
    out.push(cursor);
    cursor = byId.get(cursor)?.parentScopeId || null;
  }
  return out;
}

function isBuiltinSymbol(symbol) {
  return symbol?.builtin === true || symbol?.sourceKind === "builtin" || symbol?.fileId === "__builtin__";
}

function resolveUsageSymbol(symbols, name, line, scopeChain, accessMode = "read") {
  const callContext = accessMode === "call";
  const candidates = symbols
    .filter((symbol) => symbol.name === name)
    .filter((symbol) => (
      callContext
        // HLSL allows calling functions declared later in the file.
        ? isCallableSymbolKind(symbol.kind) || symbol.range.start.line <= line
        : symbol.range.start.line <= line
    ));
  if (candidates.length === 0) return null;
  const scopeIndex = new Map(scopeChain.map((scopeId, index) => [scopeId, index]));
  candidates.sort((a, b) => {
    if (callContext) {
      const aCallable = isCallableSymbolKind(a.kind) ? 0 : 1;
      const bCallable = isCallableSymbolKind(b.kind) ? 0 : 1;
      if (aCallable !== bCallable) return aCallable - bCallable;
      const aBuiltinPenalty = isBuiltinSymbol(a) ? 1 : 0;
      const bBuiltinPenalty = isBuiltinSymbol(b) ? 1 : 0;
      if (aBuiltinPenalty !== bBuiltinPenalty) return aBuiltinPenalty - bBuiltinPenalty;
      const aConcretePenalty = /\.\.\./.test(String(a.signature || "")) ? 1 : 0;
      const bConcretePenalty = /\.\.\./.test(String(b.signature || "")) ? 1 : 0;
      if (aConcretePenalty !== bConcretePenalty) return aConcretePenalty - bConcretePenalty;
    }
    const aDist = scopeIndex.has(String(a.scopeId || "")) ? scopeIndex.get(String(a.scopeId || "")) : Number.MAX_SAFE_INTEGER;
    const bDist = scopeIndex.has(String(b.scopeId || "")) ? scopeIndex.get(String(b.scopeId || "")) : Number.MAX_SAFE_INTEGER;
    if (aDist !== bDist) return aDist - bDist;
    const aLineDelta = Math.abs(line - a.range.start.line);
    const bLineDelta = Math.abs(line - b.range.start.line);
    if (aLineDelta !== bLineDelta) return aLineDelta - bLineDelta;
    return String(a.symbolId || "").localeCompare(String(b.symbolId || ""), "en", { sensitivity: "base" });
  });
  return candidates[0] || null;
}

function buildProjectCallableIndex(symbols) {
  const byName = new Map();
  for (const symbol of symbols || []) {
    if (!isCallableSymbolKind(symbol?.kind)) continue;
    const key = String(symbol.name || "");
    if (!key) continue;
    const entries = byName.get(key) || [];
    entries.push(symbol);
    byName.set(key, entries);
  }
  return byName;
}

function appendProjectCallableIndex(byName, symbols) {
  for (const symbol of symbols || []) {
    if (!isCallableSymbolKind(symbol?.kind)) continue;
    const key = String(symbol.name || "");
    if (!key) continue;
    const entries = byName.get(key) || [];
    if (!entries.some((item) => item.symbolId === symbol.symbolId)) {
      entries.push(symbol);
    }
    byName.set(key, entries);
  }
}

function resolveIdentifierTypeFromSymbols(symbols, name, line, scopeChain) {
  const resolved = resolveUsageSymbol(symbols, name, line, scopeChain, "read");
  return normalizeCallableTypeName(resolved?.detail || null);
}

function isKnownTypeName(symbols, name) {
  const normalized = normalizeCallableTypeName(name);
  if (!normalized) return false;
  return symbols.some((symbol) => (
    (symbol.kind === "struct" || symbol.kind === "type-alias")
    && normalizeCallableTypeName(symbol.name) === normalized
  ));
}

function resolveCallUsageSymbol({
  symbols,
  projectCallableByName,
  name,
  fileId,
  line,
  lineText,
  endCol,
  scopeChain,
}) {
  const candidates = [
    ...symbols.filter((symbol) => symbol.name === name && isCallableSymbolKind(symbol.kind)),
    ...(projectCallableByName.get(String(name || "")) || []),
  ];
  const dedupedCandidates = dedupeBy(candidates, (symbol) => symbol.symbolId);
  if (dedupedCandidates.length === 0) return null;

  const evidence = extractSameLineCallEvidence({
    lineText,
    identifierEndCol: endCol,
    resolveIdentifierType: (identifier) => resolveIdentifierTypeFromSymbols(symbols, identifier, line, scopeChain),
    isKnownTypeName: (typeName) => isKnownTypeName(symbols, typeName),
  });

  return selectBestCallableCandidate(dedupedCandidates, {
    currentFileId: fileId,
    currentLine: line,
    scopeChain,
    argCount: evidence.recoverable ? evidence.argCount : null,
    argTypes: evidence.recoverable ? evidence.argTypes : null,
  });
}

function inferAccessMode(lineText, startCol, endCol) {
  const left = lineText.slice(0, Math.max(0, startCol - 1));
  const right = lineText.slice(Math.max(0, endCol - 1));
  if (/^\s*\(/.test(right)) return "call";
  if (/^\s*(\+\+|--)/.test(right)) return "write";
  if (/(?:\+\+|--)\s*$/.test(left)) return "write";
  const assignment = /^\s*([+\-*/%&|^]?=)/.exec(right);
  if (assignment && !/^(==|!=|<=|>=)$/.test(assignment[1])) return "write";
  return "read";
}

function extractFallbackSemanticFromSource({
  fileId,
  language,
  source,
  embeddedBlocks,
  projectCallableByName = new Map(),
}) {
  const normalizedSource = String(source || "").replace(/\r\n/g, "\n");
  const lines = normalizedSource.split("\n");
  const rootScopeId = `scope:file:${fileId}`;
  const symbols = [];
  const localScopes = [{
    scopeId: rootScopeId,
    fileId,
    parentScopeId: null,
    startLine: 1,
    endLine: Math.max(1, lines.length),
    kind: "file",
  }];

  if (language === "hlsl") {
    parseHlslRegionSymbols({
      fileId,
      lines,
      lineStart: 1,
      lineEnd: lines.length,
      rootScopeId,
      symbolSink: symbols,
      scopeSink: localScopes,
    });
  } else {
    for (const block of embeddedBlocks || []) {
      const startLine = Math.max(1, Number(block.contentStartLine || 1));
      const endLine = Math.min(lines.length, Math.max(startLine, Number(block.contentEndLine || startLine)));
      parseHlslRegionSymbols({
        fileId,
        lines,
        lineStart: startLine,
        lineEnd: endLine,
        rootScopeId,
        symbolSink: symbols,
        scopeSink: localScopes,
      });
    }
  }

  const declarationPos = new Set(symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`));
  const references = symbols.map((symbol) => {
    const isInclude = symbol.kind === "include";
    return {
      refId: isInclude ? `refv2gen:include:${symbol.symbolId}` : `refv2gen:def:${symbol.symbolId}`,
      symbolId: symbol.symbolId,
      fileId: symbol.fileId,
      name: symbol.name,
      range: symbol.range,
      refKind: isInclude ? "include" : "definition",
      accessMode: isInclude ? "include" : "definition",
      contextScopeId: symbol.scopeId || rootScopeId,
      resolvedSymbolId: symbol.symbolId,
      resolvedOverloadKey: symbol.signatureHash || null,
      callsiteId: null,
      branchState: "unknown",
    };
  });

  const scanRanges = language === "hlsl"
    ? [{ startLine: 1, endLine: lines.length }]
    : (embeddedBlocks || []).map((block) => ({
      startLine: Math.max(1, Number(block.contentStartLine || 1)),
      endLine: Math.min(lines.length, Math.max(1, Number(block.contentEndLine || 1))),
    }));

  const builtinIntrinsicByName = new Map();
  function ensureBuiltinIntrinsic(name) {
    const normalizedName = String(name || "").trim();
    if (!normalizedName) return null;
    if (!HLSL_INTRINSIC_NAME_SET.has(normalizedName.toLowerCase())) return null;
    const existing = builtinIntrinsicByName.get(normalizedName);
    if (existing) return existing;
    const signature = `${normalizedName}(...)`;
    const symbol = {
      symbolId: `builtin:intrinsic:${normalizedName}`,
      symbolKey: `intrinsic:__builtin__:${normalizedName}:::`,
      fileId: "__builtin__",
      kind: "intrinsic",
      name: normalizedName,
      range: makeRange(1, 1, 1, 1),
      detail: "HLSL intrinsic",
      signature,
      hover: `HLSL intrinsic function: ${normalizedName}.`,
      scopeId: "scope:file:__builtin__",
      containerSymbolId: null,
      overloadGroupId: `ovl:__builtin__:${normalizedName}`,
      signatureHash: hashString(signature),
      stageMask: ["any"],
      sourceKind: "builtin",
      typeRefId: "type:intrinsic",
      builtin: true,
      guardExpr: null,
      branchState: "unknown",
      declContext: null,
    };
    symbols.push(symbol);
    builtinIntrinsicByName.set(normalizedName, symbol);
    return symbol;
  }

  const usageRefSeen = new Set(references.map((ref) => ref.refId));
  for (const range of scanRanges) {
    for (let lineNo = range.startLine; lineNo <= range.endLine; lineNo += 1) {
      const lineRaw = lines[lineNo - 1] || "";
      if (/^\s*#/.test(lineRaw)) continue;
      for (const identifier of extractIdentifiers(lineRaw)) {
        const lowered = identifier.name.toLowerCase();
        if (IDENTIFIER_SKIP_KEYWORDS.has(lowered)) continue;
        if (declarationPos.has(`${lineNo}:${identifier.startCol}:${identifier.name}`)) continue;
        const prevChar = lineRaw[identifier.startCol - 2] || "";
        if (prevChar === "." || prevChar === ":" || prevChar === "#") continue;

        const scope = findInnermostScope(localScopes, lineNo);
        const scopeChain = collectScopeChain(localScopes, scope?.scopeId || null);
        const accessMode = inferAccessMode(lineRaw, identifier.startCol, identifier.endCol);
        let resolved = accessMode === "call"
          ? resolveCallUsageSymbol({
            symbols,
            projectCallableByName,
            name: identifier.name,
            fileId,
            line: lineNo,
            lineText: lineRaw,
            endCol: identifier.endCol,
            scopeChain,
          })
          : resolveUsageSymbol(symbols, identifier.name, lineNo, scopeChain, accessMode);
        if (!resolved && accessMode === "call") {
          resolved = ensureBuiltinIntrinsic(identifier.name);
        }
        if (!resolved) continue;
        const refKind = accessMode === "call" ? "call" : accessMode === "write" ? "write" : "read";
        const refId = `refv2gen:use:${resolved.symbolId}:${lineNo}:${identifier.startCol}:${refKind}`;
        if (usageRefSeen.has(refId)) continue;
        usageRefSeen.add(refId);
        references.push({
          refId,
          symbolId: resolved.symbolId,
          fileId,
          name: identifier.name,
          range: makeRange(lineNo, identifier.startCol, lineNo, identifier.endCol),
          refKind,
          accessMode,
          contextScopeId: scope?.scopeId || rootScopeId,
          callsiteId: refKind === "call" ? `callsite:${fileId}:${lineNo}:${identifier.startCol}:${identifier.name}` : null,
          resolvedSymbolId: resolved.symbolId,
          resolvedOverloadKey: resolved.signatureHash || null,
          branchState: "unknown",
        });
      }

      const attrRegex = /\[\s*([A-Za-z_][A-Za-z0-9_]*)/g;
      let attrMatch = null;
      while ((attrMatch = attrRegex.exec(lineRaw)) !== null) {
        const name = attrMatch[1];
        const startCol = attrMatch.index + attrMatch[0].indexOf(name) + 1;
        if (declarationPos.has(`${lineNo}:${startCol}:${name}`)) continue;
        const scope = findInnermostScope(localScopes, lineNo);
        const scopeChain = collectScopeChain(localScopes, scope?.scopeId || null);
        const resolved = resolveUsageSymbol(symbols, name, lineNo, scopeChain, "attribute");
        if (!resolved) continue;
        const refId = `refv2gen:attr:${resolved.symbolId}:${lineNo}:${startCol}`;
        if (usageRefSeen.has(refId)) continue;
        usageRefSeen.add(refId);
        references.push({
          refId,
          symbolId: resolved.symbolId,
          fileId,
          name,
          range: makeRange(lineNo, startCol, lineNo, startCol + name.length),
          refKind: "attribute",
          accessMode: "attribute",
          contextScopeId: scope?.scopeId || rootScopeId,
          callsiteId: null,
          resolvedSymbolId: resolved.symbolId,
          resolvedOverloadKey: resolved.signatureHash || null,
          branchState: "unknown",
        });
      }
    }
  }

  return {
    symbols: dedupeBy(symbols, (symbol) => symbol.symbolId),
    references: dedupeBy(references, (reference) => reference.refId),
    localScopes: dedupeBy(localScopes, (scope) => scope.scopeId),
  };
}

function normalizeTypeName(typeName) {
  const normalized = String(typeName || "")
    .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major)\b/g, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/[?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return null;
  const tokens = normalized.split(" ");
  return tokens[tokens.length - 1] || null;
}

function normalizeIndexedSymbol(symbol) {
  const signature = String(symbol.signature || "").trim();
  const symbolKey = symbol.symbolKey
    || `${symbol.kind}:${symbol.fileId}:${symbol.name}:${signature}:${String(symbol.scopeId || "")}:${String(symbol.containerSymbolId || "")}`;
  return {
    symbolId: symbol.symbolId,
    symbolKey,
    fileId: symbol.fileId,
    kind: symbol.kind,
    name: symbol.name,
    range: symbol.range,
    detail: symbol.detail || "",
    signature: symbol.signature || "",
    hover: symbol.hover || "",
    scopeId: symbol.scopeId || `scope:file:${symbol.fileId}`,
    containerSymbolId: symbol.containerSymbolId || null,
    overloadGroupId: symbol.kind === "function" ? `ovl:${symbol.fileId}:${symbol.name}` : symbol.overloadGroupId || null,
    signatureHash: symbol.signatureHash || (symbol.signature ? hashString(symbol.signature) : null),
    stageMask: Array.isArray(symbol.stageMask) && symbol.stageMask.length > 0 ? symbol.stageMask : ["any"],
    sourceKind: symbol.sourceKind || (symbol.fileId === "__builtin__" || symbol.builtin ? "builtin" : "user"),
    typeRefId: symbol.typeRefId || null,
    builtin: !!symbol.builtin,
    guardExpr: symbol.guardExpr || null,
    branchState: symbol.branchState || "unknown",
    declContext: symbol.declContext || null,
  };
}

function normalizeIndexedReference(reference) {
  const isDefinition = reference.isDefinition === true || reference.refKind === "definition" || reference.accessMode === "definition";
  return {
    refId: reference.refId,
    symbolId: reference.symbolId,
    fileId: reference.fileId,
    name: reference.name,
    range: reference.range,
    refKind: reference.refKind || (isDefinition ? "definition" : "read"),
    accessMode: reference.accessMode || (isDefinition ? "definition" : "read"),
    contextScopeId: reference.contextScopeId || `scope:file:${reference.fileId}`,
    callsiteId: reference.callsiteId || null,
    resolvedSymbolId: reference.resolvedSymbolId || reference.symbolId || null,
    resolvedOverloadKey: reference.resolvedOverloadKey || null,
    branchState: reference.branchState || "unknown",
  };
}

function sanitizeIndexedSymbols(symbols) {
  return (symbols || []).filter((symbol) => {
    if (symbol?.kind !== "intrinsic") return true;
    if (!isBuiltinSymbol(symbol)) return true;
    return HLSL_INTRINSIC_NAME_SET.has(String(symbol.name || "").toLowerCase());
  });
}

function sanitizeIndexedReferences(references, symbolById) {
  const sanitized = [];
  for (const rawReference of references || []) {
    const reference = normalizeIndexedReference(rawReference);
    const symbolId = String(reference?.symbolId || "");
    if (!symbolId) {
      sanitized.push(reference);
      continue;
    }
    const target = symbolById.get(symbolId) || null;
    if (!target) {
      // Drop dangling builtin-intrinsic refs if the corresponding symbol was pruned.
      if (!symbolId.startsWith("builtin:intrinsic:")) sanitized.push(reference);
      continue;
    }
    if (reference.refKind === "call") {
      if (!isCallableSymbolKind(target.kind)) continue;
      reference.resolvedSymbolId = reference.resolvedSymbolId || target.symbolId;
      reference.resolvedOverloadKey = reference.resolvedOverloadKey || target.signatureHash || null;
    }
    sanitized.push(reference);
  }
  return sanitized;
}

function resolveDomainKind(symbol) {
  if (symbol.kind === "macro" || symbol.kind === "pragma") return "macro";
  if (symbol.kind === "include") return "include";
  if (symbol.kind === "struct" || symbol.kind === "field" || symbol.kind === "cbuffer" || symbol.kind === "type-alias") return "type";
  return "value";
}

function typeRefKindFromName(name) {
  if (/^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])x([2-4])$/i.test(name)) return "matrix";
  if (/^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])$/i.test(name)) return "vector";
  if (/^(bool|int|uint|half|float|double|min16float|min16int|min16uint|void)$/i.test(name)) return "primitive";
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return "struct";
  return "unknown";
}

function buildTypeData(symbols) {
  const typeById = new Map();
  const functionReturnTypeBySymbolId = new Map();
  const symbolTypeRefIdBySymbolId = new Map();
  const structMetaByTypeRefId = new Map();
  const ensureType = (typeName) => {
    const normalized = normalizeTypeName(typeName) || "unknown";
    const typeRefId = `type:${normalized}`;
    if (!typeById.has(typeRefId)) {
      typeById.set(typeRefId, {
        typeRefId,
        kind: typeRefKindFromName(normalized),
        name: normalized,
        elementTypeId: null,
        rows: null,
        cols: null,
        arraySize: null,
        targetTypeId: null,
      });
    }
    return typeRefId;
  };

  for (const primitive of ["unknown", "void", "bool", "int", "uint", "half", "float", "double"]) {
    ensureType(primitive);
  }

  for (const symbol of symbols) {
    if (symbol.typeRefId && !typeById.has(symbol.typeRefId)) {
      const fallbackName = normalizeTypeName(symbol.detail || symbol.name || symbol.typeRefId.replace(/^type:/, "")) || "unknown";
      typeById.set(symbol.typeRefId, {
        typeRefId: symbol.typeRefId,
        kind: typeRefKindFromName(fallbackName),
        name: fallbackName,
        elementTypeId: null,
        rows: null,
        cols: null,
        arraySize: null,
        targetTypeId: null,
        sourceFileId: symbol.fileId,
        sourceScopeId: symbol.scopeId || null,
      });
    }
    if (symbol.kind === "struct") {
      const typeRefId = ensureType(symbol.name);
      typeById.set(typeRefId, { ...typeById.get(typeRefId), kind: "struct" });
      structMetaByTypeRefId.set(typeRefId, {
        qualifiedKey: `struct:${symbol.fileId}:${symbol.scopeId || "scope:file"}:${symbol.name}`,
        sourceFileId: symbol.fileId,
        sourceScopeId: symbol.scopeId || null,
      });
      symbolTypeRefIdBySymbolId.set(symbol.symbolId, typeRefId);
      continue;
    }
    if (symbol.kind === "cbuffer") {
      const typeRefId = ensureType(symbol.name);
      typeById.set(typeRefId, { ...typeById.get(typeRefId), kind: "struct" });
      structMetaByTypeRefId.set(typeRefId, {
        qualifiedKey: `cbuffer:${symbol.fileId}:${symbol.scopeId || "scope:file"}:${symbol.name}`,
        sourceFileId: symbol.fileId,
        sourceScopeId: symbol.scopeId || null,
      });
      symbolTypeRefIdBySymbolId.set(symbol.symbolId, typeRefId);
      continue;
    }
    if (symbol.kind === "type-alias") {
      const typeRefId = ensureType(symbol.name);
      typeById.set(typeRefId, {
        ...typeById.get(typeRefId),
        kind: "alias",
        targetTypeId: ensureType(symbol.detail || "unknown"),
      });
      symbolTypeRefIdBySymbolId.set(symbol.symbolId, typeRefId);
      continue;
    }
    if (symbol.kind === "function") {
      const fnTypeRefId = `type:functionReturn:${symbol.symbolId}`;
      const targetTypeId = ensureType(symbol.detail || "unknown");
      typeById.set(fnTypeRefId, {
        typeRefId: fnTypeRefId,
        kind: "functionReturn",
        name: `function-return:${symbol.name}`,
        elementTypeId: null,
        rows: null,
        cols: null,
        arraySize: null,
        targetTypeId,
      });
      functionReturnTypeBySymbolId.set(symbol.symbolId, fnTypeRefId);
      symbolTypeRefIdBySymbolId.set(symbol.symbolId, targetTypeId);
      continue;
    }
    if (symbol.detail) {
      symbolTypeRefIdBySymbolId.set(symbol.symbolId, ensureType(symbol.detail));
    }
  }

  for (const [typeRefId, meta] of structMetaByTypeRefId) {
    const typeRef = typeById.get(typeRefId);
    if (!typeRef) continue;
    typeById.set(typeRefId, {
      ...typeRef,
      qualifiedKey: meta.qualifiedKey,
      sourceFileId: meta.sourceFileId,
      sourceScopeId: meta.sourceScopeId,
    });
  }

  return {
    ensureType,
    functionReturnTypeBySymbolId,
    symbolTypeRefIdBySymbolId,
    types: [...typeById.values()].sort((a, b) => String(a.typeRefId).localeCompare(String(b.typeRefId), "en", { sensitivity: "base" })),
  };
}

function mapBindingDeclKind(symbol) {
  if (symbol.kind === "parameter") return "param";
  if (symbol.kind === "variable") {
    return symbol.scopeId && symbol.scopeId.startsWith("scope:file:") ? "global" : "local";
  }
  if (symbol.kind === "field") return "field";
  if (symbol.kind === "function") return "function";
  if (symbol.kind === "macro") return "macro";
  if (symbol.kind === "include") return "include";
  if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") return "type";
  return null;
}

function buildBindingData(symbols, typeData) {
  const out = [];
  for (const symbol of symbols) {
    const declKind = mapBindingDeclKind(symbol);
    if (!declKind) continue;
    const typeRefId =
      symbol.kind === "function"
        ? (typeData.functionReturnTypeBySymbolId.get(symbol.symbolId) || typeData.ensureType(symbol.detail || "unknown"))
        : (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer")
          ? typeData.ensureType(symbol.name)
          : (typeData.symbolTypeRefIdBySymbolId.get(symbol.symbolId) || typeData.ensureType(symbol.detail || "unknown"));
    out.push({
      bindingId: `bind:${symbol.symbolId}`,
      fileId: symbol.fileId,
      name: symbol.name,
      scopeId: symbol.scopeId || `scope:file:${symbol.fileId}`,
      declKind,
      typeRefId,
      declRange: symbol.range,
      symbolId: symbol.symbolId,
      containerBindingId: symbol.containerSymbolId ? `bind:${symbol.containerSymbolId}` : null,
    });
  }
  return out.sort((a, b) => String(a.bindingId).localeCompare(String(b.bindingId), "en", { sensitivity: "base" }));
}

function estimateBytes(value) {
  return Buffer.byteLength(JSON.stringify(value), "utf8");
}

function splitChunks(items, targetBytes, estimate) {
  const chunks = [];
  let active = [];
  let activeBytes = 0;
  const flush = () => {
    if (active.length === 0) return;
    chunks.push(active);
    active = [];
    activeBytes = 0;
  };
  for (const item of items) {
    const nextBytes = Math.max(16, estimate(item));
    if (active.length > 0 && activeBytes + nextBytes > targetBytes) {
      flush();
    }
    active.push(item);
    activeBytes += nextBytes;
  }
  flush();
  if (chunks.length === 0) chunks.push([]);
  return chunks;
}

function buildDomainChunkPlan(versionDir, buildSegment, domain, symbols, references) {
  const symbolIdSet = new Set(symbols.map((symbol) => symbol.symbolId));
  const refsBySymbolId = new Map();
  for (const ref of references) {
    if (!symbolIdSet.has(ref.symbolId)) continue;
    const list = refsBySymbolId.get(ref.symbolId) || [];
    list.push(ref);
    refsBySymbolId.set(ref.symbolId, list);
  }
  const units = symbols.map((symbol) => {
    const refs = (refsBySymbolId.get(symbol.symbolId) || []).sort(referenceSortStable);
    return {
      symbol,
      refs,
      bytes: estimateBytes(symbol) + refs.reduce((sum, ref) => sum + estimateBytes(ref), 0) + 24,
    };
  });
  const chunks = splitChunks(units, CHUNK_TARGET_BYTES, (unit) => unit.bytes);
  return chunks.map((chunkUnits, index) => {
    const chunkKey = `${domain}-${String(index).padStart(4, "0")}`;
    return {
      chunkKey,
      pathRel: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "builds", buildSegment, "domains", `${chunkKey}.json`))}`,
      symbols: chunkUnits.map((unit) => unit.symbol),
      references: chunkUnits.flatMap((unit) => unit.refs),
    };
  });
}

async function listVersionDirs(generatedRoot, requestedVersionDir) {
  if (requestedVersionDir) return [requestedVersionDir];
  let entries = [];
  try {
    entries = await fs.readdir(generatedRoot, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!/^urp-[^/]+$/i.test(entry.name)) continue;
    const v2ManifestPath = path.join(generatedRoot, entry.name, "viewer-v2", "manifest.json");
    // eslint-disable-next-line no-await-in-loop
    if (await exists(v2ManifestPath)) out.push(entry.name);
  }
  return out.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

function deriveBootstrapFileKey(fileId) {
  return Buffer.from(String(fileId || "").trim() || "file", "utf8").toString("base64url");
}

function normalizeBootstrapFileLanguage(fileId, rawLanguage) {
  const normalized = String(rawLanguage || "").trim().toLowerCase();
  if (normalized === "shaderlab" || normalized === "hlsl") return normalized;
  if (/\.shader$/i.test(String(fileId || ""))) return "shaderlab";
  return "hlsl";
}

function buildEmbeddedBlocksFromPayload(filePayload, lines) {
  const rawBlocks = Array.isArray(filePayload.blockMap)
    ? filePayload.blockMap
    : (Array.isArray(filePayload.embeddedBlocks) ? filePayload.embeddedBlocks : []);
  return rawBlocks.map((block) => ({
    blockId: block.blockId,
    kind: "embedded-hlsl",
    hostStartLine: block.hostStartLine || block.hostRange?.start?.line || block.contentStartLine || 1,
    hostEndLine: block.hostEndLine || block.hostRange?.end?.line || block.contentEndLine || lines.length,
    contentStartLine: block.contentStartLine || 1,
    contentEndLine: block.contentEndLine || lines.length,
    startKeyword: block.startKeyword || "HLSLPROGRAM",
    endKeyword: block.endKeyword || "ENDHLSL",
  }));
}

function buildSourceMapFromPayload(filePayload, embeddedBlocks) {
  if (Array.isArray(filePayload.sourceMap) && filePayload.sourceMap.length > 0) {
    return filePayload.sourceMap.map((entry) => ({
      blockId: entry.blockId,
      embeddedStartLine: Number(entry.embeddedStartLine || 1),
      hostStartLine: Number(entry.hostStartLine || 1),
    }));
  }
  return embeddedBlocks.map((block) => ({
    blockId: block.blockId,
    embeddedStartLine: block.contentStartLine,
    hostStartLine: block.contentStartLine,
  }));
}

function buildTokenContextsFromPayload(filePayload, language, lineCount, embeddedBlocks) {
  if (Array.isArray(filePayload.tokenContexts) && filePayload.tokenContexts.length > 0) {
    return filePayload.tokenContexts
      .map((context) => ({
        startLine: Math.max(1, Number(context.startLine || 1)),
        endLine: Math.max(1, Number(context.endLine || lineCount)),
        languageContext: context.languageContext === "shaderlab"
          ? "shaderlab"
          : (context.languageContext === "embedded-hlsl" ? "embedded-hlsl" : "hlsl"),
        blockId: context.blockId || null,
      }))
      .sort((a, b) => a.startLine - b.startLine || a.endLine - b.endLine);
  }
  if (language === "shaderlab") {
    return [
      { startLine: 1, endLine: lineCount, languageContext: "shaderlab", blockId: null },
      ...embeddedBlocks.map((block) => ({
        startLine: block.contentStartLine,
        endLine: block.contentEndLine,
        languageContext: "embedded-hlsl",
        blockId: block.blockId,
      })),
    ];
  }
  return [{ startLine: 1, endLine: lineCount, languageContext: "hlsl", blockId: null }];
}

async function loadBootstrapFilePayloadPlans(viewerV2Root) {
  const fileRoot = path.join(viewerV2Root, "files");
  let entries = [];
  try {
    entries = await fs.readdir(fileRoot, { withFileTypes: true });
  } catch {
    throw new Error(`bootstrap file payload root is missing: ${fileRoot}`);
  }

  const plans = [];
  const seenFileIds = new Set();
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
    const payloadPath = path.join(fileRoot, entry.name);
    // eslint-disable-next-line no-await-in-loop
    const filePayload = JSON.parse(await fs.readFile(payloadPath, "utf8"));
    const fileId = String(filePayload.fileId || "").trim();
    if (!fileId) throw new Error(`bootstrap file payload is missing fileId: ${payloadPath}`);
    if (seenFileIds.has(fileId)) {
      throw new Error(`duplicate bootstrap file payload fileId: ${fileId}`);
    }
    seenFileIds.add(fileId);
    const source = String(filePayload.source || "");
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    const lineCount = Number.isFinite(Number(filePayload.lineCount)) && Number(filePayload.lineCount) > 0
      ? Number(filePayload.lineCount)
      : Math.max(1, lines.length);
    const language = normalizeBootstrapFileLanguage(fileId, filePayload.language);
    const embeddedBlocks = buildEmbeddedBlocksFromPayload(filePayload, lines);
    const sourceMap = buildSourceMapFromPayload(filePayload, embeddedBlocks);
    const tokenContexts = buildTokenContextsFromPayload(filePayload, language, Math.max(1, lines.length), embeddedBlocks);
    plans.push({
      fileId,
      fileKey: String(filePayload.fileKey || "").trim() || deriveBootstrapFileKey(fileId),
      displayPath: String(filePayload.displayPath || "").trim() || fileId,
      language,
      lineCount,
      source,
      lines,
      embeddedBlocks,
      sourceMap,
      tokenContexts,
      bootstrapPayload: filePayload,
    });
  }

  if (plans.length === 0) {
    throw new Error(`bootstrap file payload root is empty: ${fileRoot}`);
  }

  return plans.sort((a, b) => {
    return a.displayPath.localeCompare(b.displayPath, "en", { numeric: true, sensitivity: "base" })
      || a.fileId.localeCompare(b.fileId, "en", { numeric: true, sensitivity: "base" });
  });
}

function normalizeIncludeLiteral(value) {
  return String(value || "").trim().replace(/\\/g, "/");
}

function normalizeBootstrapPath(value) {
  const normalized = normalizeIncludeLiteral(value);
  if (!normalized) return "";
  return path.posix.normalize(normalized);
}

function getPathBaseName(pathValue) {
  const normalized = normalizeBootstrapPath(pathValue);
  const index = normalized.lastIndexOf("/");
  return index >= 0 ? normalized.slice(index + 1) : normalized;
}

function buildBootstrapFileLookup(filePayloadPlans) {
  const entries = filePayloadPlans.map((plan) => ({
    fileId: plan.fileId,
    normalizedFileId: normalizeBootstrapPath(plan.fileId),
  }));
  return {
    entries,
    byExactPath: new Map(entries.map((entry) => [entry.normalizedFileId, entry.fileId])),
  };
}

function resolveRelativeIncludeTarget(sourceFileId, literal) {
  const normalizedLiteral = normalizeBootstrapPath(literal);
  const normalizedSource = normalizeBootstrapPath(sourceFileId);
  if (!normalizedLiteral || !normalizedSource) return null;
  if (normalizedLiteral.startsWith("<") || normalizedLiteral.startsWith("/")) return null;
  return path.posix.normalize(path.posix.join(path.posix.dirname(normalizedSource), normalizedLiteral));
}

function rankBootstrapIncludeTargetCandidate(fileId, normalizedLiteral, relativeCandidate) {
  const normalizedFileId = normalizeBootstrapPath(fileId);
  const literalBase = getPathBaseName(normalizedLiteral);
  const fileBase = getPathBaseName(normalizedFileId);
  let score = 0;
  if (relativeCandidate && normalizedFileId === relativeCandidate) score += 420;
  if (normalizedFileId === normalizedLiteral) score += 400;
  else if (normalizedFileId.endsWith(`/${normalizedLiteral}`)) score += 280;
  else if (normalizedLiteral.endsWith(`/${normalizedFileId}`)) score += 240;
  if (fileBase === literalBase) score += 120;
  if (normalizedFileId.includes("/ShaderLibrary/")) score += 24;
  if (normalizedFileId.includes("/Runtime/")) score += 8;
  return score;
}

function resolveBootstrapIncludeTarget(lookup, sourceFileId, literal) {
  const normalizedLiteral = normalizeBootstrapPath(literal);
  if (!normalizedLiteral) return null;

  const relativeCandidate = resolveRelativeIncludeTarget(sourceFileId, normalizedLiteral);
  const literalBase = getPathBaseName(normalizedLiteral);
  const candidates = new Set();

  if (lookup.byExactPath.has(normalizedLiteral)) {
    candidates.add(lookup.byExactPath.get(normalizedLiteral));
  }
  if (relativeCandidate && lookup.byExactPath.has(relativeCandidate)) {
    candidates.add(lookup.byExactPath.get(relativeCandidate));
  }

  for (const entry of lookup.entries) {
    const fileBase = getPathBaseName(entry.normalizedFileId);
    const matches =
      entry.normalizedFileId === normalizedLiteral
      || entry.normalizedFileId.endsWith(`/${normalizedLiteral}`)
      || normalizedLiteral.endsWith(`/${entry.normalizedFileId}`)
      || fileBase === literalBase;
    if (matches) candidates.add(entry.fileId);
  }

  return [...candidates].sort((a, b) => {
    const scoreDiff =
      rankBootstrapIncludeTargetCandidate(b, normalizedLiteral, relativeCandidate)
      - rankBootstrapIncludeTargetCandidate(a, normalizedLiteral, relativeCandidate);
    if (scoreDiff !== 0) return scoreDiff;
    return a.localeCompare(b, "en", { numeric: true, sensitivity: "base" });
  })[0] || null;
}

function resolveLineLanguageContext(tokenContexts, lineNo, language) {
  let best = null;
  for (const context of tokenContexts || []) {
    if (lineNo < context.startLine || lineNo > context.endLine) continue;
    if (!best) {
      best = context;
      continue;
    }
    const bestSpan = best.endLine - best.startLine;
    const currentSpan = context.endLine - context.startLine;
    if (currentSpan < bestSpan) best = context;
  }
  if (best) return best.languageContext;
  return language === "shaderlab" ? "shaderlab" : "hlsl";
}

function rebuildIncludeGraph(filePayloadPlans) {
  const lookup = buildBootstrapFileLookup(filePayloadPlans);
  const includeGraph = [];
  for (const plan of filePayloadPlans) {
    for (let lineNo = 1; lineNo <= plan.lines.length; lineNo += 1) {
      const line = plan.lines[lineNo - 1] || "";
      const match = /^\s*#\s*(include|include_with_pragmas)\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
      if (!match) continue;
      const literal = normalizeIncludeLiteral(match[2] || match[3] || "");
      if (!literal) continue;
      const target = resolveBootstrapIncludeTarget(lookup, plan.fileId, literal);
      if (!target) continue;
      const literalIndex = line.indexOf(literal);
      const startCol = literalIndex >= 0 ? literalIndex + 1 : 1;
      includeGraph.push({
        sourceFileId: plan.fileId,
        literal,
        target,
        kind: match[1] === "include_with_pragmas" ? "include_with_pragmas" : "include",
        languageContext: resolveLineLanguageContext(plan.tokenContexts, lineNo, plan.language),
        range: {
          start: { line: lineNo, col: startCol },
          end: { line: lineNo, col: startCol + literal.length },
        },
      });
    }
  }
  return dedupeBy(
    includeGraph,
    (edge) => `${edge.sourceFileId}|${edge.target}|${edge.kind}|${edge.range.start.line}|${edge.range.start.col}`,
  );
}

function buildRootLocalScope(fileId, lineCount) {
  return {
    scopeId: `scope:file:${fileId}`,
    fileId,
    parentScopeId: null,
    startLine: 1,
    endLine: Math.max(1, lineCount),
    kind: "file",
  };
}

async function readDomainPayloadFromIndexPath(indexPath, generatedRoot) {
  if (!indexPath || !(await exists(indexPath))) return null;
  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  const chunkEntries = Array.isArray(index.chunks) ? index.chunks : [];
  const symbols = [];
  const references = [];
  for (const entry of chunkEntries) {
    const chunkPath = resolveGeneratedPublicPath(generatedRoot, entry.path)
      || path.join(path.dirname(indexPath), path.basename(String(entry.path || "")));
    // eslint-disable-next-line no-await-in-loop
    if (!(await exists(chunkPath))) return null;
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (Array.isArray(chunk.symbols)) symbols.push(...chunk.symbols);
    if (Array.isArray(chunk.references)) references.push(...chunk.references);
  }
  return { symbols, references };
}

async function loadBootstrapDomainPayload(viewerV2Root, generatedRoot, manifest, domain) {
  const manifestIndexPath = resolveGeneratedPublicPath(generatedRoot, manifest?.domainIndexPaths?.[domain]);
  const manifestPayload = await readDomainPayloadFromIndexPath(manifestIndexPath, generatedRoot);
  if (manifestPayload && (manifestPayload.symbols.length > 0 || manifestPayload.references.length > 0)) {
    return manifestPayload;
  }
  const flatIndexPath = path.join(viewerV2Root, "domains", `${domain}-index.json`);
  const flatPayload = await readDomainPayloadFromIndexPath(flatIndexPath, generatedRoot);
  if (flatPayload && (flatPayload.symbols.length > 0 || flatPayload.references.length > 0)) {
    return flatPayload;
  }
  throw new Error(`bootstrap domain payload is unavailable for ${domain} (${path.basename(flatIndexPath)})`);
}

async function loadBootstrapDomainSymbols(viewerV2Root, generatedRoot, manifest) {
  const symbols = [];
  const references = [];
  for (const domain of DOMAIN_KINDS) {
    // eslint-disable-next-line no-await-in-loop
    const payload = await loadBootstrapDomainPayload(viewerV2Root, generatedRoot, manifest, domain);
    symbols.push(...payload.symbols);
    references.push(...payload.references);
  }
  return { symbols, references };
}

async function readTableEntriesFromIndexPath(indexPath, generatedRoot, entriesKey) {
  if (!indexPath || !(await exists(indexPath))) return null;
  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  const chunkEntries = Array.isArray(index.chunks) ? index.chunks : [];
  const entries = [];
  for (const chunkEntry of chunkEntries) {
    const chunkPath = resolveGeneratedPublicPath(generatedRoot, chunkEntry.path)
      || path.join(path.dirname(indexPath), path.basename(String(chunkEntry.path || "")));
    // eslint-disable-next-line no-await-in-loop
    if (!(await exists(chunkPath))) return null;
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (Array.isArray(chunk[entriesKey])) entries.push(...chunk[entriesKey]);
  }
  return entries;
}

async function loadBootstrapTableEntries({
  viewerV2Root,
  generatedRoot,
  manifestPaths,
  flatIndexPath,
  entriesKey,
  label,
}) {
  const resolvedManifestPaths = Array.isArray(manifestPaths)
    ? manifestPaths
      .map((item) => resolveGeneratedPublicPath(generatedRoot, item))
      .filter(Boolean)
    : [];
  if (resolvedManifestPaths.length > 0) {
    const manifestEntries = [];
    let manifestUsable = true;
    for (const indexPath of resolvedManifestPaths) {
      // eslint-disable-next-line no-await-in-loop
      const entries = await readTableEntriesFromIndexPath(indexPath, generatedRoot, entriesKey);
      if (!entries) {
        manifestUsable = false;
        break;
      }
      manifestEntries.push(...entries);
    }
    if (manifestUsable && manifestEntries.length > 0) {
      return manifestEntries;
    }
  }

  const flatEntries = await readTableEntriesFromIndexPath(
    path.join(viewerV2Root, flatIndexPath),
    generatedRoot,
    entriesKey,
  );
  if (flatEntries && flatEntries.length > 0) return flatEntries;
  throw new Error(`bootstrap ${label} payload is unavailable (${flatIndexPath})`);
}

export async function generateVersion({ repoRoot, unityProjectRoot, generatedRoot, versionDir }) {
  const generatedAtDate = new Date();
  const generatedAt = generatedAtDate.toISOString();
  const buildVersion = buildLocalBuildVersion(generatedAtDate);
  const publishPaths = buildStableViewerV2PublishPaths(generatedRoot, versionDir, buildVersion);
  const liveV2Root = publishPaths.liveRoot;
  const v2Root = publishPaths.stagingRoot;
  const sourceManifestPath = path.join(liveV2Root, "manifest.json");
  if (!(await exists(sourceManifestPath))) return { ok: false, reason: "missing v2 manifest" };

  const sourceManifest = JSON.parse(await fs.readFile(sourceManifestPath, "utf8"));
  await fs.rm(v2Root, { recursive: true, force: true });
  let published = false;
  try {
    const publicRoot = path.resolve(generatedRoot, "..");
    const v2FilesRoot = path.join(publishPaths.stagingBuildRoot, "files");
    const v2DomainsRoot = path.join(publishPaths.stagingBuildRoot, "domains");
    const v2TypesRoot = path.join(publishPaths.stagingBuildRoot, "types");
    const v2BindingsRoot = path.join(publishPaths.stagingBuildRoot, "bindings");
    await fs.mkdir(v2FilesRoot, { recursive: true });
    await fs.mkdir(v2DomainsRoot, { recursive: true });
    await fs.mkdir(v2TypesRoot, { recursive: true });
    await fs.mkdir(v2BindingsRoot, { recursive: true });

    const filePayloadPlans = await loadBootstrapFilePayloadPlans(liveV2Root);
    if (filePayloadPlans.length === 0) {
      throw new Error(`bootstrap file payload set is empty for ${versionDir}`);
    }

    const catalogPath = await collectUnityLanguageCatalog({
      repoRoot,
      unityProjectRoot,
      versionDir,
      outputRoot: path.join(generatedRoot, versionDir, "viewer-v2"),
    });
    const catalogRel = `/${toPosix(path.relative(publicRoot, catalogPath))}`;

    const loaded = await loadBootstrapDomainSymbols(liveV2Root, generatedRoot, sourceManifest);
    await loadBootstrapTableEntries({
      viewerV2Root: liveV2Root,
      generatedRoot,
      manifestPaths: sourceManifest.typeTablePaths,
      flatIndexPath: path.join("types", "type-table-index.json"),
      entriesKey: "types",
      label: "type-table",
    });
    await loadBootstrapTableEntries({
      viewerV2Root: liveV2Root,
      generatedRoot,
      manifestPaths: sourceManifest.bindingTablePaths,
      flatIndexPath: path.join("bindings", "binding-table-index.json"),
      entriesKey: "bindings",
      label: "binding-table",
    });
    const indexedSymbols = sanitizeIndexedSymbols(
      dedupeBy(loaded.symbols.map(normalizeIndexedSymbol), (item) => item.symbolId),
    );
    const indexedSymbolById = new Map(indexedSymbols.map((symbol) => [symbol.symbolId, symbol]));
    const indexedReferences = sanitizeIndexedReferences(
      dedupeBy(loaded.references, (item) => item.refId),
      indexedSymbolById,
    );
    const projectCallableByName = buildProjectCallableIndex(indexedSymbols);
    const generatedSymbols = [];
    const generatedReferences = [];
    for (const plan of filePayloadPlans) {
      const parsed = extractFallbackSemanticFromSource({
        fileId: plan.fileId,
        language: plan.language,
        source: plan.source,
        embeddedBlocks: plan.embeddedBlocks,
        projectCallableByName,
      });
      generatedSymbols.push(...parsed.symbols);
      generatedReferences.push(...parsed.references);
      appendProjectCallableIndex(projectCallableByName, parsed.symbols);
      plan.localScopes = dedupeBy(
        [buildRootLocalScope(plan.fileId, plan.lines.length), ...(parsed.localScopes || [])],
        (scope) => scope.scopeId,
      );
    }

    const symbols = dedupeBy(
      [...indexedSymbols, ...generatedSymbols],
      (item) => item.symbolId,
    ).sort(symbolSortStable);
    const references = dedupeBy(
      [...indexedReferences, ...generatedReferences],
      (item) => item.refId,
    ).sort(referenceSortStable);

    const typeData = buildTypeData(symbols);
    const typedSymbols = symbols.map((symbol) => {
      if (symbol.typeRefId) return symbol;
      let inferredTypeRefId = typeData.symbolTypeRefIdBySymbolId.get(symbol.symbolId) || null;
      if (!inferredTypeRefId) {
        if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") {
          inferredTypeRefId = typeData.ensureType(symbol.name);
        } else if (symbol.kind === "function") {
          const fnReturnType = typeData.functionReturnTypeBySymbolId.get(symbol.symbolId);
          inferredTypeRefId = fnReturnType
            ? (typeData.types.find((typeRef) => typeRef.typeRefId === fnReturnType)?.targetTypeId || typeData.ensureType(symbol.detail || "unknown"))
            : typeData.ensureType(symbol.detail || "unknown");
        } else if (symbol.detail) {
          inferredTypeRefId = typeData.ensureType(symbol.detail);
        }
      }
      return {
        ...symbol,
        typeRefId: inferredTypeRefId || null,
      };
    });
    const bindings = buildBindingData(typedSymbols, typeData);
    const includeGraph = rebuildIncludeGraph(filePayloadPlans);
    const includeCountByFileId = new Map();
    for (const edge of includeGraph) {
      const sourceFileId = String(edge.sourceFileId || edge.fileId || "").trim();
      if (!sourceFileId) continue;
      includeCountByFileId.set(sourceFileId, Number(includeCountByFileId.get(sourceFileId) || 0) + 1);
    }
    const symbolIdsByFileId = new Map();
    const outlineCountByFileId = new Map();
    for (const symbol of typedSymbols) {
      const fileId = String(symbol.fileId || "").trim();
      if (!fileId) continue;
      const symbolIds = symbolIdsByFileId.get(fileId) || [];
      symbolIds.push(symbol.symbolId);
      symbolIdsByFileId.set(fileId, symbolIds);
      if (!symbol.containerSymbolId) {
        outlineCountByFileId.set(fileId, Number(outlineCountByFileId.get(fileId) || 0) + 1);
      }
    }
    const fileEntries = [];
    for (const plan of filePayloadPlans) {
      const symbolIds = symbolIdsByFileId.get(plan.fileId) || [];
      const payload = {
        schemaVersion: SCHEMA_VERSION,
        generatedAt,
        versionDir,
        fileId: plan.fileId,
        fileKey: plan.fileKey,
        displayPath: plan.displayPath,
        language: plan.language,
        lineCount: plan.lineCount,
        source: plan.source,
        blockMap: plan.embeddedBlocks,
        sourceMap: plan.sourceMap,
        localScopes: plan.localScopes || [buildRootLocalScope(plan.fileId, plan.lines.length)],
        tokenContexts: plan.tokenContexts,
        symbolIds,
      };
      const outputPath = path.join(v2FilesRoot, `${plan.fileKey}.json`);
      // eslint-disable-next-line no-await-in-loop
      await fs.writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
      fileEntries.push({
        fileId: plan.fileId,
        fileKey: plan.fileKey,
        displayPath: plan.displayPath,
        language: plan.language,
        lineCount: plan.lineCount,
        symbolCount: symbolIds.length,
        outlineCount: Number(outlineCountByFileId.get(plan.fileId) || 0),
        includesCount: Number(includeCountByFileId.get(plan.fileId) || 0),
        filePath: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment, "files", `${plan.fileKey}.json`))}`,
      });
    }
    if (fileEntries.length === 0) {
      throw new Error(`refusing to publish empty viewer-v2 manifest for ${versionDir}`);
    }

    const symbolsByDomain = { macro: [], include: [], type: [], value: [] };
    for (const symbol of typedSymbols) symbolsByDomain[resolveDomainKind(symbol)].push(symbol);
    const symbolIdDomain = new Map();
    for (const domain of DOMAIN_KINDS) {
      for (const symbol of symbolsByDomain[domain]) symbolIdDomain.set(symbol.symbolId, domain);
    }
    const referencesByDomain = { macro: [], include: [], type: [], value: [] };
    for (const ref of references) {
      const domain = symbolIdDomain.get(ref.symbolId);
      if (domain) referencesByDomain[domain].push(ref);
    }

    const domainIndexPaths = {};
    let totalChunks = 0;

    for (const domain of DOMAIN_KINDS) {
    const plan = buildDomainChunkPlan(
      versionDir,
      publishPaths.buildSegment,
      domain,
      symbolsByDomain[domain],
      referencesByDomain[domain],
    );
    const chunkEntries = [];
    for (const chunk of plan) {
      const payload = {
        schemaVersion: SCHEMA_VERSION,
        generatedAt,
        versionDir,
        buildVersion,
        kind: "shader-viewer-domain-chunk-v4",
        domain,
        chunkKey: chunk.chunkKey,
        symbolCount: chunk.symbols.length,
        referenceCount: chunk.references.length,
        symbols: chunk.symbols,
        references: chunk.references,
      };
      const chunkPath = path.join(v2DomainsRoot, `${chunk.chunkKey}.json`);
      const serialized = `${JSON.stringify(payload, null, 2)}\n`;
      // eslint-disable-next-line no-await-in-loop
      await fs.writeFile(chunkPath, serialized, "utf8");
      chunkEntries.push({
        chunkKey: chunk.chunkKey,
        path: chunk.pathRel,
        entryCount: chunk.symbols.length + chunk.references.length,
        byteSize: Buffer.byteLength(serialized, "utf8"),
      });
    }
    const indexName = `${domain}-index.json`;
    const indexPath = path.join(v2DomainsRoot, indexName);
    const indexPayload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-domain-index-v4",
      domain,
      symbolCount: symbolsByDomain[domain].length,
      referenceCount: referencesByDomain[domain].length,
      chunkTargetBytes: CHUNK_TARGET_BYTES,
      chunks: chunkEntries,
    };
    await fs.writeFile(indexPath, `${JSON.stringify(indexPayload, null, 2)}\n`, "utf8");
    domainIndexPaths[domain] = `/${toPosix(path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment, "domains", indexName))}`;
    totalChunks += chunkEntries.length;
  }

    const typeChunks = splitChunks(typeData.types, CHUNK_TARGET_BYTES, (item) => estimateBytes(item) + 4);
    const typeChunkEntries = [];
    for (let i = 0; i < typeChunks.length; i += 1) {
    const chunkKey = `type-table-${String(i).padStart(4, "0")}`;
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-type-table-chunk-v4",
      chunkKey,
      typeCount: typeChunks[i].length,
      types: typeChunks[i],
    };
    const fileName = `${chunkKey}.json`;
    const chunkPath = path.join(v2TypesRoot, fileName);
    const serialized = `${JSON.stringify(payload, null, 2)}\n`;
    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(chunkPath, serialized, "utf8");
    typeChunkEntries.push({
      chunkKey,
      path: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment, "types", fileName))}`,
      entryCount: typeChunks[i].length,
      byteSize: Buffer.byteLength(serialized, "utf8"),
    });
  }
    const typeIndexName = "type-table-index.json";
    await fs.writeFile(
    path.join(v2TypesRoot, typeIndexName),
    `${JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-type-table-index-v4",
      typeCount: typeData.types.length,
      chunkTargetBytes: CHUNK_TARGET_BYTES,
      chunks: typeChunkEntries,
    }, null, 2)}\n`,
    "utf8",
  );
    totalChunks += typeChunkEntries.length;

    const bindingChunks = splitChunks(bindings, CHUNK_TARGET_BYTES, (item) => estimateBytes(item) + 4);
    const bindingChunkEntries = [];
    for (let i = 0; i < bindingChunks.length; i += 1) {
    const chunkKey = `binding-table-${String(i).padStart(4, "0")}`;
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-binding-table-chunk-v4",
      chunkKey,
      bindingCount: bindingChunks[i].length,
      bindings: bindingChunks[i],
    };
    const fileName = `${chunkKey}.json`;
    const chunkPath = path.join(v2BindingsRoot, fileName);
    const serialized = `${JSON.stringify(payload, null, 2)}\n`;
    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(chunkPath, serialized, "utf8");
    bindingChunkEntries.push({
      chunkKey,
      path: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment, "bindings", fileName))}`,
      entryCount: bindingChunks[i].length,
      byteSize: Buffer.byteLength(serialized, "utf8"),
    });
  }
    const bindingIndexName = "binding-table-index.json";
    await fs.writeFile(
    path.join(v2BindingsRoot, bindingIndexName),
    `${JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-binding-table-index-v4",
      bindingCount: bindings.length,
      chunkTargetBytes: CHUNK_TARGET_BYTES,
      chunks: bindingChunkEntries,
    }, null, 2)}\n`,
    "utf8",
  );
    totalChunks += bindingChunkEntries.length;

    const manifest = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-index-v2",
      files: fileEntries,
      includeGraph,
      languageCatalogPath: catalogRel,
      domainIndexPaths,
      typeTablePaths: [`/${toPosix(path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment, "types", typeIndexName))}`],
      bindingTablePaths: [`/${toPosix(path.join("generated", versionDir, "viewer-v2", "builds", publishPaths.buildSegment, "bindings", bindingIndexName))}`],
      initialFileId: fileEntries.some((entry) => entry.fileId === sourceManifest.initialFileId)
        ? sourceManifest.initialFileId
        : (fileEntries[0]?.fileId || null),
    };
    if (!manifest.initialFileId) {
      throw new Error(`viewer-v2 manifest is missing a valid initialFileId for ${versionDir}`);
    }
    const manifestPath = path.join(v2Root, "manifest.json");
    await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");
    await publishStableViewerV2Root({
      liveRoot: liveV2Root,
      liveBuildRoot: publishPaths.liveBuildRoot,
      stagingRoot: v2Root,
      stagingBuildRoot: publishPaths.stagingBuildRoot,
      buildSegment: publishPaths.buildSegment,
      previousBuildVersion: typeof sourceManifest.buildVersion === "string" ? sourceManifest.buildVersion : null,
    });
    published = true;

    return {
      ok: true,
      manifestPath: path.join(liveV2Root, "manifest.json"),
      files: fileEntries.length,
      symbols: typedSymbols.length,
      references: references.length,
      types: typeData.types.length,
      bindings: bindings.length,
      chunks: totalChunks,
    };
  } finally {
    if (!published) {
      await fs.rm(v2Root, { recursive: true, force: true });
    }
  }
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const unityProjectRoot = path.resolve(args.unityProjectRoot);
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listVersionDirs(generatedRoot, args.versionDir);
  if (versionDirs.length === 0) {
    process.stdout.write("[generate-shader-viewer-index-v2] skip: no version dirs\n");
    return;
  }
  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await generateVersion({ repoRoot, unityProjectRoot, generatedRoot, versionDir });
    if (!result.ok) {
      process.stdout.write(`[generate-shader-viewer-index-v2] skip ${versionDir}: ${result.reason}\n`);
      continue;
    }
    process.stdout.write(
      `[generate-shader-viewer-index-v2] wrote ${toPosix(path.relative(repoRoot, result.manifestPath))} `
      + `(files=${result.files}, symbols=${result.symbols}, refs=${result.references}, types=${result.types}, bindings=${result.bindings}, chunks=${result.chunks})\n`,
    );
  }
}

function isDirectExecution() {
  const entryPath = process.argv[1];
  if (!entryPath) return false;
  try {
    return path.resolve(entryPath) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  main().catch((error) => {
    process.stderr.write(`[generate-shader-viewer-index-v2] error: ${String(error?.stack ?? error)}\n`);
    process.exitCode = 1;
  });
}
