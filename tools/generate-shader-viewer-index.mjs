
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  getVersionDirRegex,
  listVersionDirs,
  loadGeneratedPipelineConfig,
} from "./_lib/generated-pipeline-config.mjs";

const SCHEMA_VERSION = "1.0";
const SOURCE_CODE_ROOT = "code";
const VIEWER_ROOT = "viewer";

const SEMANTIC_DOCS = {
  SV_Position: "System-value semantic carrying clip-space position.",
  SV_Target: "System-value semantic for fragment output color target.",
  SV_Target0: "System-value semantic for fragment output color target 0.",
  SV_Target1: "System-value semantic for fragment output color target 1.",
  SV_Depth: "System-value semantic for fragment depth output.",
  SV_VertexID: "System-value semantic for vertex index input.",
  SV_InstanceID: "System-value semantic for instance index input.",
  SV_IsFrontFace: "System-value semantic indicating front-facing primitive.",
  TEXCOORD0: "General interpolator semantic TEXCOORD0.",
  TEXCOORD1: "General interpolator semantic TEXCOORD1.",
  TEXCOORD2: "General interpolator semantic TEXCOORD2.",
  TEXCOORD3: "General interpolator semantic TEXCOORD3.",
  COLOR: "General interpolator semantic for vertex/fragment color.",
  POSITION: "Legacy semantic for position input/output.",
  NORMAL: "Legacy semantic for normal input/output.",
  TANGENT: "Legacy semantic for tangent input/output.",
};

const INTRINSIC_DOCS = {
  abs: "Returns the absolute value.",
  acos: "Returns arccosine.",
  all: "Returns true if all components are non-zero.",
  any: "Returns true if any component is non-zero.",
  asin: "Returns arcsine.",
  atan: "Returns arctangent.",
  ceil: "Rounds up to nearest integer.",
  clamp: "Clamps value to [min, max].",
  cos: "Returns cosine.",
  cross: "Returns cross product.",
  ddx: "Returns partial derivative in x.",
  ddy: "Returns partial derivative in y.",
  distance: "Returns Euclidean distance.",
  dot: "Returns dot product.",
  exp: "Returns e^x.",
  floor: "Rounds down to nearest integer.",
  frac: "Returns fractional component.",
  fwidth: "Returns |ddx| + |ddy| magnitude estimate.",
  lerp: "Linearly interpolates between values.",
  log: "Returns natural logarithm.",
  max: "Returns maximum.",
  min: "Returns minimum.",
  mul: "Matrix/vector multiply helper.",
  normalize: "Returns normalized vector.",
  pow: "Returns x raised to y.",
  reflect: "Returns reflection vector.",
  refract: "Returns refraction vector.",
  rsqrt: "Returns reciprocal square root.",
  saturate: "Clamps value to [0, 1].",
  sign: "Returns sign of value.",
  sin: "Returns sine.",
  smoothstep: "Returns smooth Hermite interpolation.",
  sqrt: "Returns square root.",
  step: "Returns step function result.",
  tan: "Returns tangent.",
  tex2D: "Legacy texture sampling intrinsic.",
  tex2Dlod: "Legacy LOD texture sampling intrinsic.",
};

const FUNCTION_SKIP_KEYWORDS = new Set([
  "if",
  "for",
  "while",
  "switch",
  "case",
  "return",
  "catch",
  "foreach",
]);

const HLSL_QUALIFIERS = new Set([
  "inline",
  "static",
  "const",
  "UNITY_INLINE",
  "UNITY_FORCEINLINE",
  "UNITY_NOINLINE",
  "UNITY_FLATTEN",
  "UNITY_BRANCH",
]);

const INTRINSIC_SET = new Set(Object.keys(INTRINSIC_DOCS));
const SEMANTIC_SET = new Set(Object.keys(SEMANTIC_DOCS));
const DEFAULT_SYMBOLS_PER_CHUNK = 1000;
const symbolsPerChunk = Number.isInteger(Number(process.env.SYMBOLS_PER_CHUNK))
  && Number(process.env.SYMBOLS_PER_CHUNK) > 0
  ? Number(process.env.SYMBOLS_PER_CHUNK)
  : DEFAULT_SYMBOLS_PER_CHUNK;

function toPosixPath(value) {
  return value.replace(/\\/g, "/");
}

function collapseWhitespace(value) {
  return value.replace(/\s+/g, " ").trim();
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

// Local-time build marker truncated to minutes for cache/version checks.
function buildLocalBuildVersion(date = new Date()) {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  const hour = pad2(date.getHours());
  const minute = pad2(date.getMinutes());
  return `${year}-${month}-${day}T${hour}:${minute}`;
}

function buildSymbolChunkPayloads(versionDir, symbols, references) {
  if (symbols.length === 0) {
    return [];
  }

  /** @type {Array<{schemaVersion: string, versionDir: string, chunkKey: string, symbols: any[], references: any[]}>} */
  const payloads = [];
  const symbolIdToChunkKey = new Map();

  let chunkIndex = 0;
  for (let start = 0; start < symbols.length; start += symbolsPerChunk) {
    const chunkSymbols = symbols.slice(start, start + symbolsPerChunk);
    const chunkKey = `symbol-${chunkIndex}`;
    chunkIndex += 1;

    payloads.push({
      schemaVersion: SCHEMA_VERSION,
      versionDir,
      chunkKey,
      symbols: chunkSymbols,
      references: [],
    });

    for (const symbol of chunkSymbols) {
      symbolIdToChunkKey.set(symbol.symbolId, chunkKey);
    }
  }

  const payloadByKey = new Map(payloads.map((payload) => [payload.chunkKey, payload]));
  for (const ref of references) {
    const chunkKey = symbolIdToChunkKey.get(ref.symbolId);
    if (!chunkKey) {
      continue;
    }
    const payload = payloadByKey.get(chunkKey);
    if (!payload) {
      continue;
    }
    payload.references.push(ref);
  }

  return payloads;
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function sanitizeSymbolName(name) {
  const safe = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return safe || "sym";
}

function toLegacyAnchor(kind, name, line) {
  const kindMap = {
    include: "in",
    function: "fn",
    struct: "st",
    macro: "mc",
    cbuffer: "cb",
    pass: "ps",
    subshader: "sb",
    properties: "pr",
    semantic: "sm",
    intrinsic: "in",
  };
  const prefix = kindMap[kind] || "sym";
  return `${prefix}-${sanitizeSymbolName(name)}-l${line}`;
}

function makeRange(startLine, startCol, endLine, endCol) {
  return {
    start: { line: startLine, col: startCol },
    end: { line: endLine, col: endCol },
  };
}

function countMatches(value, regex) {
  const matches = value.match(regex);
  return matches ? matches.length : 0;
}

function countParentheses(value) {
  return {
    open: countMatches(value, /\(/g),
    close: countMatches(value, /\)/g),
  };
}

function countBraces(value) {
  return {
    open: countMatches(value, /\{/g),
    close: countMatches(value, /\}/g),
  };
}

function stripLineComment(line) {
  const idx = line.indexOf("//");
  if (idx >= 0) {
    return line.slice(0, idx);
  }
  return line;
}

function getIdentifierRanges(line) {
  const result = [];
  const text = stripLineComment(line);
  const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
  let match;
  while ((match = regex.exec(text)) !== null) {
    result.push({
      name: match[0],
      startCol: match.index + 1,
      endCol: match.index + match[0].length + 1,
    });
  }
  return result;
}

function isMacroLikeIdentifier(name) {
  return /^[A-Z][A-Z0-9_]{2,}$/.test(name);
}

function isTypeLikeIdentifier(name) {
  return /^[A-Z][A-Za-z0-9_]*$/.test(name);
}

function isFunctionLikeOccurrence(line, endCol) {
  const after = line.slice(Math.max(0, endCol - 1));
  return /^\s*\(/.test(after);
}

function tryParseFunctionDefinition(lines, startLine, endLine) {
  const firstRaw = lines[startLine - 1] ?? "";
  const firstTrim = firstRaw.trim();
  if (!firstTrim || firstTrim.startsWith("#") || firstTrim.startsWith("//")) {
    return null;
  }
  if (FUNCTION_SKIP_KEYWORDS.has(firstTrim.split(/\s+/)[0])) {
    return null;
  }
  const firstParen = firstRaw.indexOf("(");
  if (firstParen < 0) {
    return null;
  }

  const left = firstRaw.slice(0, firstParen).trim();
  if (!left || /[=.]/.test(left)) {
    return null;
  }

  const tokens = left.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) {
    return null;
  }

  const name = tokens[tokens.length - 1];
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) {
    return null;
  }
  if (FUNCTION_SKIP_KEYWORDS.has(name)) {
    return null;
  }

  let signatureEndLine = startLine;
  let parenDepth = 0;
  const signatureLines = [];

  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const line = lines[lineNo - 1] ?? "";
    signatureLines.push(line);
    const pc = countParentheses(line);
    parenDepth += pc.open;
    parenDepth -= pc.close;
    signatureEndLine = lineNo;
    if (parenDepth <= 0) {
      break;
    }
  }

  if (parenDepth > 0) {
    return null;
  }

  const tailLine = lines[signatureEndLine - 1] ?? "";
  const closeIdx = tailLine.lastIndexOf(")");
  const afterClose = closeIdx >= 0 ? tailLine.slice(closeIdx + 1) : "";

  if (afterClose.includes(";") && !afterClose.includes("{")) {
    return null;
  }

  let hasOpenBrace = afterClose.includes("{");
  if (!hasOpenBrace) {
    for (let lineNo = signatureEndLine + 1; lineNo <= endLine; lineNo += 1) {
      const t = (lines[lineNo - 1] ?? "").trim();
      if (!t || t.startsWith("//")) {
        continue;
      }
      if (t.startsWith(":")) {
        continue;
      }
      hasOpenBrace = t.startsWith("{") || t.includes("{");
      break;
    }
  }

  if (!hasOpenBrace) {
    return null;
  }

  const signature = collapseWhitespace(signatureLines.join(" "));
  const signatureLeft = signature.slice(0, signature.indexOf("(")).trim();
  const signatureTokens = signatureLeft.split(/\s+/).filter(Boolean);
  if (signatureTokens.length < 2) {
    return null;
  }
  let returnTokens = signatureTokens.slice(0, -1);
  while (returnTokens.length > 1 && HLSL_QUALIFIERS.has(returnTokens[0])) {
    returnTokens = returnTokens.slice(1);
  }

  let nameLine = startLine;
  let nameStartCol = firstRaw.indexOf(name) + 1;
  for (let lineNo = startLine; lineNo <= signatureEndLine; lineNo += 1) {
    const line = lines[lineNo - 1] ?? "";
    const idx = line.indexOf(name);
    if (idx >= 0) {
      const before = idx === 0 ? "" : line[idx - 1];
      const after = idx + name.length >= line.length ? "" : line[idx + name.length];
      if (!/[A-Za-z0-9_]/.test(before) && !/[A-Za-z0-9_]/.test(after)) {
        nameLine = lineNo;
        nameStartCol = idx + 1;
        break;
      }
    }
  }

  const openParenIdx = signature.indexOf("(");
  const closeParenIdx = signature.lastIndexOf(")");
  const params =
    openParenIdx >= 0 && closeParenIdx > openParenIdx
      ? signature.slice(openParenIdx + 1, closeParenIdx).trim()
      : "";

  return {
    name,
    signature,
    returnType: collapseWhitespace(returnTokens.join(" ")),
    params,
    signatureEndLine,
    nameLine,
    nameStartCol,
  };
}

function findBraceBlockEnd(lines, startLine, endLine) {
  let depth = 0;
  let opened = false;

  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const line = lines[lineNo - 1] ?? "";
    const counts = countBraces(stripLineComment(line));
    if (counts.open > 0) {
      opened = true;
    }
    depth += counts.open;
    depth -= counts.close;

    if (opened && depth <= 0) {
      return lineNo;
    }
  }

  return startLine;
}

function toFileKey(fileId) {
  return Buffer.from(fileId).toString("base64url");
}

function symbolSort(a, b) {
  if (a.fileId !== b.fileId) {
    return a.fileId.localeCompare(b.fileId);
  }
  if (a.range.start.line !== b.range.start.line) {
    return a.range.start.line - b.range.start.line;
  }
  if (a.range.start.col !== b.range.start.col) {
    return a.range.start.col - b.range.start.col;
  }
  if (a.kind !== b.kind) {
    return a.kind.localeCompare(b.kind);
  }
  return a.name.localeCompare(b.name);
}

function normalizePackageInclude(includeText, packageAliasByPackageName) {
  const normalized = toPosixPath(includeText.trim());
  for (const [packageName, alias] of packageAliasByPackageName.entries()) {
    const prefix = `Packages/${packageName}/`;
    if (normalized.startsWith(prefix)) {
      return `${alias}/${normalized.slice(prefix.length)}`;
    }
  }
  return normalized;
}

function buildPackageLookupTables(packageStates) {
  const packageByScope = new Map();
  const packageAliasByPackageName = new Map();

  for (const pkg of packageStates) {
    packageByScope.set(pkg.scope, pkg);
    packageAliasByPackageName.set(pkg.packageName, pkg.alias);
  }

  return {
    packageByScope,
    packageAliasByPackageName,
  };
}

function extractCodeBlockFromGeneratedMarkdown(markdownText) {
  const normalized = markdownText.replace(/\r\n/g, "\n");
  const sectionStart = normalized.indexOf("\n## Code");
  const searchText = sectionStart >= 0 ? normalized.slice(sectionStart) : normalized;
  const match = searchText.match(/```[^\n]*\n([\s\S]*?)\n```/);
  if (!match) {
    return null;
  }
  return match[1];
}

function parseShaderLabBlocks(lines, endLine) {
  const blocks = [];
  let subShaderCount = 0;
  let passCount = 0;

  for (let lineNo = 1; lineNo <= endLine; lineNo += 1) {
    const line = lines[lineNo - 1] ?? "";
    const trimmed = stripLineComment(line).trim();

    const propertiesMatch = /^Properties\b/i.exec(trimmed);
    if (propertiesMatch) {
      const end = findBraceBlockEnd(lines, lineNo, endLine);
      blocks.push({
        kind: "properties",
        name: "Properties",
        startLine: lineNo,
        endLine: end,
      });
      lineNo = Math.max(lineNo, end);
      continue;
    }

    const subShaderMatch = /^SubShader\b/i.exec(trimmed);
    if (subShaderMatch) {
      subShaderCount += 1;
      const end = findBraceBlockEnd(lines, lineNo, endLine);
      blocks.push({
        kind: "subshader",
        name: `SubShader ${subShaderCount}`,
        startLine: lineNo,
        endLine: end,
      });
      continue;
    }

    const passMatch = /^Pass\b/i.exec(trimmed);
    if (passMatch) {
      passCount += 1;
      const end = findBraceBlockEnd(lines, lineNo, endLine);
      blocks.push({
        kind: "pass",
        name: `Pass ${passCount}`,
        startLine: lineNo,
        endLine: end,
      });
      lineNo = Math.max(lineNo, end);
    }
  }

  return blocks;
}

function parseEmbeddedBlocks(lines, fileId) {
  const blocks = [];

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const line = (lines[lineNo - 1] ?? "").trim();
    const startMatch = /^(HLSLINCLUDE|HLSLPROGRAM|CGPROGRAM)\b/i.exec(line);
    if (!startMatch) {
      continue;
    }

    const keyword = startMatch[1].toUpperCase();
    const endKeyword = keyword === "CGPROGRAM" ? "ENDCG" : "ENDHLSL";
    let endLine = lineNo;

    for (let seek = lineNo + 1; seek <= lines.length; seek += 1) {
      const t = (lines[seek - 1] ?? "").trim().toUpperCase();
      if (t.startsWith(endKeyword)) {
        endLine = seek;
        break;
      }
    }

    const contentStartLine = Math.min(endLine, lineNo + 1);
    const contentEndLine = Math.max(contentStartLine - 1, endLine - 1);

    blocks.push({
      blockId: `blk:${fileId}:${lineNo}`,
      fileId,
      languageContext: "embedded-hlsl",
      hostRange: makeRange(lineNo, 1, endLine, (lines[endLine - 1] ?? "").length + 1),
      lineMap: {
        embeddedStartLine: 1,
        hostStartLine: contentStartLine,
      },
      contentStartLine,
      contentEndLine,
      startKeyword: keyword,
      endKeyword,
    });

    lineNo = Math.max(lineNo, endLine);
  }

  return blocks;
}

function buildSymbolId(kind, name, fileId, line, col) {
  return `sym:${kind}:${name}:${fileId}:${line}:${col}`;
}

function parseHlslRegion({
  lines,
  startLine,
  endLine,
  fileId,
  languageContext,
  blockId,
  packageAliasByPackageName,
  symbolSink,
  includeSink,
}) {
  if (startLine > endLine) {
    return;
  }

  let lineNo = startLine;
  while (lineNo <= endLine) {
    const lineRaw = lines[lineNo - 1] ?? "";
    const lineNoComment = stripLineComment(lineRaw);

    const includeMatch = /^\s*#\s*include(?:_with_pragmas)?\s+"([^"]+)"/.exec(lineNoComment);
    if (includeMatch) {
      const includeLiteral = includeMatch[1];
      const startCol = lineNoComment.indexOf(includeLiteral) + 1;
      const includeKind = /include_with_pragmas/.test(lineNoComment) ? "include_with_pragmas" : "include";
      includeSink.push({
        fileId,
        languageContext,
        blockId,
        literal: includeLiteral,
        target: normalizePackageInclude(includeLiteral, packageAliasByPackageName),
        kind: includeKind,
        range: makeRange(lineNo, startCol, lineNo, startCol + includeLiteral.length),
      });

      symbolSink.push({
        symbolId: buildSymbolId("include", includeLiteral, fileId, lineNo, startCol),
        kind: "include",
        name: includeLiteral,
        fileId,
        languageContext,
        blockId,
        range: makeRange(lineNo, startCol, lineNo, startCol + includeLiteral.length),
        detail: includeKind,
        hover: collapseWhitespace(lineNoComment.trim()),
        legacyAnchor: toLegacyAnchor("include", includeLiteral, lineNo),
      });
    }

    const macroMatch = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lineNoComment);
    if (macroMatch) {
      const name = macroMatch[1];
      const startCol = lineNoComment.indexOf(name) + 1;
      const symbol = {
        symbolId: buildSymbolId("macro", name, fileId, lineNo, startCol),
        kind: "macro",
        name,
        fileId,
        languageContext,
        blockId,
        range: makeRange(lineNo, startCol, lineNo, startCol + name.length),
        signature: collapseWhitespace(lineNoComment.trim()),
        detail: "#define macro",
        hover: collapseWhitespace(lineNoComment.trim()),
        legacyAnchor: toLegacyAnchor("macro", name, lineNo),
      };
      symbolSink.push(symbol);
    }

    const cbufferMatch = /^\s*cbuffer\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lineNoComment);
    if (cbufferMatch) {
      const name = cbufferMatch[1];
      const startCol = lineNoComment.indexOf(name) + 1;
      const blockEnd = findBraceBlockEnd(lines, lineNo, endLine);
      const symbol = {
        symbolId: buildSymbolId("cbuffer", name, fileId, lineNo, startCol),
        kind: "cbuffer",
        name,
        fileId,
        languageContext,
        blockId,
        range: makeRange(
          lineNo,
          startCol,
          Math.max(lineNo, blockEnd),
          (lines[Math.max(lineNo, blockEnd) - 1] ?? "").length + 1,
        ),
        detail: "Constant buffer",
        hover: `cbuffer ${name}`,
        legacyAnchor: toLegacyAnchor("cbuffer", name, lineNo),
      };
      symbolSink.push(symbol);
      lineNo = Math.max(lineNo, blockEnd);
      lineNo += 1;
      continue;
    }

    const structMatch = /^\s*struct\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(lineNoComment);
    if (structMatch) {
      const name = structMatch[1];
      const startCol = lineNoComment.indexOf(name) + 1;
      const blockEnd = findBraceBlockEnd(lines, lineNo, endLine);
      const symbol = {
        symbolId: buildSymbolId("struct", name, fileId, lineNo, startCol),
        kind: "struct",
        name,
        fileId,
        languageContext,
        blockId,
        range: makeRange(
          lineNo,
          startCol,
          Math.max(lineNo, blockEnd),
          (lines[Math.max(lineNo, blockEnd) - 1] ?? "").length + 1,
        ),
        detail: "Struct",
        hover: `struct ${name}`,
        legacyAnchor: toLegacyAnchor("struct", name, lineNo),
      };
      symbolSink.push(symbol);
      lineNo = Math.max(lineNo, blockEnd);
      lineNo += 1;
      continue;
    }

    const fn = tryParseFunctionDefinition(lines, lineNo, endLine);
    if (fn) {
      const symbol = {
        symbolId: buildSymbolId("function", fn.name, fileId, fn.nameLine, fn.nameStartCol),
        kind: "function",
        name: fn.name,
        fileId,
        languageContext,
        blockId,
        range: makeRange(
          fn.nameLine,
          fn.nameStartCol,
          fn.nameLine,
          fn.nameStartCol + fn.name.length,
        ),
        signature: fn.signature,
        returnType: fn.returnType,
        params: fn.params,
        detail: "Function",
        hover: fn.signature,
        legacyAnchor: toLegacyAnchor("function", fn.name, fn.nameLine),
      };
      symbolSink.push(symbol);
      lineNo = Math.max(lineNo, fn.signatureEndLine);
      lineNo += 1;
      continue;
    }

    lineNo += 1;
  }
}

function resolveIncludeTarget({
  literal,
  sourcePath,
  fileIdByRealPath,
  packageStates,
  packageAliasByPackageName,
}) {
  const pkgMapped = normalizePackageInclude(literal, packageAliasByPackageName);
  if (pkgMapped.startsWith("<")) return pkgMapped;

  if (!sourcePath) return pkgMapped;

  const candidateAbsolute = toPosixPath(path.resolve(path.dirname(sourcePath), literal));
  const canonical = fileIdByRealPath.get(candidateAbsolute.toLowerCase());
  if (canonical) return canonical;

  for (const pkg of packageStates) {
    if (!pkg.rootPath) continue;
    const prefix = toPosixPath(pkg.rootPath);
    if (candidateAbsolute.startsWith(`${prefix}/`)) {
      return `${pkg.alias}/${candidateAbsolute.slice(prefix.length + 1)}`;
    }
  }

  return pkgMapped;
}

function closestSymbolByName(candidates, fileId, line) {
  if (!candidates || candidates.length === 0) {
    return null;
  }

  const sameFile = candidates.filter((symbol) => symbol.fileId === fileId);
  const pool = sameFile.length > 0 ? sameFile : candidates;

  return pool
    .slice()
    .sort((a, b) => {
      const distA = Math.abs(a.range.start.line - line);
      const distB = Math.abs(b.range.start.line - line);
      if (distA !== distB) {
        return distA - distB;
      }
      return a.symbolId.localeCompare(b.symbolId);
    })[0];
}

function buildBuiltinSymbols() {
  const symbols = [];
  for (const [name, text] of Object.entries(SEMANTIC_DOCS)) {
    symbols.push({
      symbolId: `builtin:semantic:${name}`,
      kind: "semantic",
      name,
      fileId: "__builtin__",
      languageContext: "hlsl",
      range: makeRange(1, 1, 1, 1),
      detail: "HLSL semantic",
      hover: text,
      builtin: true,
    });
  }
  for (const [name, text] of Object.entries(INTRINSIC_DOCS)) {
    symbols.push({
      symbolId: `builtin:intrinsic:${name}`,
      kind: "intrinsic",
      name,
      fileId: "__builtin__",
      languageContext: "hlsl",
      range: makeRange(1, 1, 1, 1),
      detail: "HLSL intrinsic",
      hover: text,
      builtin: true,
    });
  }
  return symbols;
}

function inferLanguageByExt(relativeSourcePath) {
  const lower = relativeSourcePath.toLowerCase();
  if (lower.endsWith(".shader")) {
    return "shaderlab";
  }
  return "hlsl";
}

function mapCodeDocToSource({ relativeFromCodeRoot, packageByScope }) {
  const normalized = toPosixPath(relativeFromCodeRoot);
  if (!normalized.endsWith(".md")) {
    return null;
  }

  const sourceRelative = normalized.slice(0, -".md".length);
  if (!sourceRelative.includes("/")) {
    return null;
  }

  const [scope, ...rest] = sourceRelative.split("/");
  if (rest.length === 0) {
    return null;
  }

  const packageState = packageByScope.get(scope);
  if (!packageState) return null;

  const relativeSource = rest.join("/");
  return {
    fileId: `${packageState.alias}/${relativeSource}`,
    sourcePath: packageState.rootPath ? path.join(packageState.rootPath, ...rest) : null,
    language: inferLanguageByExt(relativeSource),
    relativeSource,
  };
}

async function listCodeDocEntries(codeRoot) {
  const results = [];

  async function walk(current) {
    const entries = await fs.readdir(current, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        await walk(absolute);
        continue;
      }
      if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) {
        continue;
      }
      const rel = toPosixPath(path.relative(codeRoot, absolute));
      if (rel.toLowerCase() === "index.md") {
        continue;
      }
      results.push({ absolutePath: absolute, relativeFromCodeRoot: rel });
    }
  }

  await walk(codeRoot);
  return results;
}

function buildRoutePath(versionDir, relativeFromCodeRoot) {
  const noMd = relativeFromCodeRoot.slice(0, -".md".length);
  return `/${toPosixPath(path.posix.join("generated", versionDir, SOURCE_CODE_ROOT, noMd))}`;
}

async function writeJson(filePath, payload) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
}

async function generateForVersion({ repoRoot, versionDir, config }) {
  const generatedVersionRoot = path.join(repoRoot, config.generatedRoot, versionDir);
  const codeRoot = path.join(generatedVersionRoot, SOURCE_CODE_ROOT);
  if (!(await exists(codeRoot))) {
    return {
      versionDir,
      ok: false,
      reason: `missing code root: ${toPosixPath(codeRoot)}`,
    };
  }

  const packageStates = [];
  for (const packageConfig of config.packages) {
    const envKey = `SHADER_VIEWER_PACKAGE_ROOT_${packageConfig.scope}`;
    const overrideRoot = process.env[envKey] ? path.resolve(process.env[envKey]) : "";
    const candidateRoot = overrideRoot || path.join(repoRoot, "Packages", packageConfig.packageName);
    const rootPath = (await exists(candidateRoot)) ? candidateRoot : null;
    packageStates.push({
      ...packageConfig,
      rootPath,
    });
  }

  const missingRequired = packageStates
    .filter((pkg) => pkg.required && !pkg.rootPath)
    .map((pkg) => pkg.scope);
  if (missingRequired.length > 0) {
    return {
      versionDir,
      ok: false,
      reason: `missing required package roots for scopes: ${missingRequired.join(", ")}`,
    };
  }

  const { packageByScope, packageAliasByPackageName } = buildPackageLookupTables(packageStates);

  const docs = await listCodeDocEntries(codeRoot);
  const files = [];

  for (const doc of docs) {
    const mapped = mapCodeDocToSource({
      relativeFromCodeRoot: doc.relativeFromCodeRoot,
      packageByScope,
    });
    if (!mapped) {
      continue;
    }

    let sourceNormalized = "";
    if (mapped.sourcePath && (await exists(mapped.sourcePath))) {
      const source = await fs.readFile(mapped.sourcePath, "utf8");
      sourceNormalized = source.replace(/\r\n/g, "\n");
    } else {
      const markdown = await fs.readFile(doc.absolutePath, "utf8");
      const extracted = extractCodeBlockFromGeneratedMarkdown(markdown);
      if (!extracted) {
        continue;
      }
      sourceNormalized = extracted;
    }
    const lines = sourceNormalized.split("\n");

    const routePath = buildRoutePath(versionDir, doc.relativeFromCodeRoot);
    const fileKey = toFileKey(mapped.fileId);

    files.push({
      fileId: mapped.fileId,
      fileKey,
      routePath,
      language: mapped.language,
      sourcePath: mapped.sourcePath || "",
      source: sourceNormalized,
      lines,
    });
  }

  files.sort((a, b) => a.fileId.localeCompare(b.fileId));

  if (files.length === 0) {
    return {
      versionDir,
      ok: false,
      reason: "no source files matched generated code docs",
    };
  }

  const fileIdByRealPath = new Map();
  for (const file of files) {
    if (!file.sourcePath) {
      continue;
    }
    const key = toPosixPath(path.resolve(file.sourcePath)).toLowerCase();
    fileIdByRealPath.set(key, file.fileId);
  }

  const symbols = [];
  const references = [];
  const embeddedBlocksAll = [];
  const filePayloads = [];
  const includesAll = [];

  for (const file of files) {
    const fileSymbols = [];
    const fileIncludes = [];
    const fileOutline = [];
    const tokenContexts = [];

    if (file.language === "hlsl") {
      parseHlslRegion({
        lines: file.lines,
        startLine: 1,
        endLine: file.lines.length,
        fileId: file.fileId,
        languageContext: "hlsl",
        blockId: null,
        packageAliasByPackageName,
        symbolSink: fileSymbols,
        includeSink: fileIncludes,
      });
      tokenContexts.push({
        startLine: 1,
        endLine: file.lines.length,
        languageContext: "hlsl",
        blockId: null,
      });
    } else {
      const shaderLabBlocks = parseShaderLabBlocks(file.lines, file.lines.length);
      for (const block of shaderLabBlocks) {
        const startCol = (file.lines[block.startLine - 1] ?? "").search(/\S|$/) + 1;
        const endCol = (file.lines[block.endLine - 1] ?? "").length + 1;
        const symbol = {
          symbolId: buildSymbolId(block.kind, block.name, file.fileId, block.startLine, startCol),
          kind: block.kind,
          name: block.name,
          fileId: file.fileId,
          languageContext: "shaderlab",
          blockId: null,
          range: makeRange(block.startLine, startCol, block.endLine, endCol),
          detail: `ShaderLab ${block.kind}`,
          hover: `${block.kind} ${block.name}`,
          legacyAnchor: toLegacyAnchor(block.kind, block.name, block.startLine),
        };
        fileSymbols.push(symbol);
      }

      const embedded = parseEmbeddedBlocks(file.lines, file.fileId);
      for (const block of embedded) {
        embeddedBlocksAll.push(block);
        if (block.contentStartLine <= block.contentEndLine) {
          parseHlslRegion({
            lines: file.lines,
            startLine: block.contentStartLine,
            endLine: block.contentEndLine,
            fileId: file.fileId,
            languageContext: "embedded-hlsl",
            blockId: block.blockId,
            packageAliasByPackageName,
            symbolSink: fileSymbols,
            includeSink: fileIncludes,
          });

          tokenContexts.push({
            startLine: block.contentStartLine,
            endLine: block.contentEndLine,
            languageContext: "embedded-hlsl",
            blockId: block.blockId,
          });
        }
      }
    }

    fileSymbols.sort(symbolSort);

    for (const symbol of fileSymbols) {
      symbols.push(symbol);
    }

    const semanticSeen = new Set();
    const intrinsicSeen = new Set();
    const localTokenOccurrences = [];

    for (const ctx of tokenContexts) {
      for (let lineNo = ctx.startLine; lineNo <= ctx.endLine; lineNo += 1) {
        const line = file.lines[lineNo - 1] ?? "";
        const cleaned = stripLineComment(line);

        const semanticRegex = /:\s*([A-Za-z_][A-Za-z0-9_]*)/g;
        let sm;
        while ((sm = semanticRegex.exec(cleaned)) !== null) {
          const name = sm[1];
          if (!SEMANTIC_SET.has(name)) {
            continue;
          }
          const startCol = sm.index + sm[0].indexOf(name) + 1;
          const key = `${name}@${lineNo}@${startCol}`;
          if (!semanticSeen.has(key)) {
            semanticSeen.add(key);
            localTokenOccurrences.push({
              name,
              fileId: file.fileId,
              languageContext: ctx.languageContext,
              blockId: ctx.blockId,
              range: makeRange(lineNo, startCol, lineNo, startCol + name.length),
              hint: "semantic",
            });
          }
        }

        const ids = getIdentifierRanges(line);
        for (const id of ids) {
          const name = id.name;
          const functionLike = isFunctionLikeOccurrence(line, id.endCol);
          const macroLike = isMacroLikeIdentifier(name);
          const typeLike = isTypeLikeIdentifier(name);
          const builtinLike = INTRINSIC_SET.has(name) || SEMANTIC_SET.has(name);

          if (!functionLike && !macroLike && !typeLike && !builtinLike) {
            continue;
          }

          if (FUNCTION_SKIP_KEYWORDS.has(name)) {
            continue;
          }

          if (INTRINSIC_SET.has(name)) {
            const intrinsicKey = `${name}@${lineNo}@${id.startCol}`;
            if (intrinsicSeen.has(intrinsicKey)) {
              continue;
            }
            intrinsicSeen.add(intrinsicKey);
          }

          if (SEMANTIC_SET.has(name)) {
            const semanticKey = `${name}@${lineNo}@${id.startCol}`;
            if (semanticSeen.has(semanticKey)) {
              continue;
            }
            semanticSeen.add(semanticKey);
          }

          localTokenOccurrences.push({
            name,
            fileId: file.fileId,
            languageContext: ctx.languageContext,
            blockId: ctx.blockId,
            range: makeRange(lineNo, id.startCol, lineNo, id.endCol),
            hint: INTRINSIC_SET.has(name)
              ? "intrinsic"
              : SEMANTIC_SET.has(name)
                ? "semantic"
                : functionLike
                  ? "function"
                  : macroLike
                    ? "macro"
                    : "type",
          });
        }
      }
    }

    fileOutline.push(
      ...fileSymbols
        .filter((symbol) =>
          ["include", "function", "struct", "cbuffer", "pass", "subshader", "properties", "macro"].includes(
            symbol.kind,
          ),
        )
        .map((symbol) => ({
          symbolId: symbol.symbolId,
          kind: symbol.kind,
          name: symbol.name,
          languageContext: symbol.languageContext,
          range: symbol.range,
        })),
    );

    filePayloads.push({
      fileId: file.fileId,
      fileKey: file.fileKey,
      routePath: file.routePath,
      language: file.language,
      lineCount: file.lines.length,
      source: file.source,
      symbols: fileSymbols,
      outline: fileOutline,
      includes: fileIncludes,
      tokenOccurrences: localTokenOccurrences,
      embeddedBlocks:
        file.language === "shaderlab"
          ? embeddedBlocksAll.filter((block) => block.fileId === file.fileId)
          : [],
    });

    includesAll.push(...fileIncludes.map((inc) => ({ ...inc, sourceFileId: file.fileId })));
  }

  const builtinSymbols = buildBuiltinSymbols();
  symbols.push(...builtinSymbols);

  symbols.sort((a, b) => {
    if (a.fileId !== b.fileId) {
      return a.fileId.localeCompare(b.fileId);
    }
    if (a.range.start.line !== b.range.start.line) {
      return a.range.start.line - b.range.start.line;
    }
    return a.range.start.col - b.range.start.col;
  });

  const symbolsByName = new Map();
  for (const symbol of symbols) {
    const list = symbolsByName.get(symbol.name) || [];
    list.push(symbol);
    symbolsByName.set(symbol.name, list);
  }

  const refDedupe = new Set();

  for (const symbol of symbols) {
    if (symbol.fileId === "__builtin__") {
      continue;
    }
    const refId = `ref:def:${symbol.symbolId}`;
    const key = `${symbol.symbolId}:${symbol.fileId}:${symbol.range.start.line}:${symbol.range.start.col}`;
    if (!refDedupe.has(key)) {
      refDedupe.add(key);
      references.push({
        refId,
        symbolId: symbol.symbolId,
        name: symbol.name,
        fileId: symbol.fileId,
        languageContext: symbol.languageContext,
        range: symbol.range,
        isDefinition: true,
      });
    }
  }

  for (const filePayload of filePayloads) {
    for (const occurrence of filePayload.tokenOccurrences) {
      const candidates = symbolsByName.get(occurrence.name) || [];
      if (candidates.length === 0) {
        continue;
      }

      let resolvedSymbol = null;
      if (INTRINSIC_SET.has(occurrence.name)) {
        resolvedSymbol =
          candidates.find((c) => c.symbolId === `builtin:intrinsic:${occurrence.name}`) || null;
      } else if (SEMANTIC_SET.has(occurrence.name)) {
        resolvedSymbol =
          candidates.find((c) => c.symbolId === `builtin:semantic:${occurrence.name}`) || null;
      }

      if (!resolvedSymbol) {
        let preferred = candidates;
        if (occurrence.hint === "function") {
          preferred = candidates.filter((c) => c.kind === "function" || c.kind === "macro");
        } else if (occurrence.hint === "macro") {
          preferred = candidates.filter((c) => c.kind === "macro");
        } else if (occurrence.hint === "type") {
          preferred = candidates.filter(
            (c) => c.kind === "struct" || c.kind === "cbuffer" || c.kind === "macro",
          );
        }
        if (preferred.length === 0) {
          preferred = candidates;
        }
        resolvedSymbol = closestSymbolByName(preferred, occurrence.fileId, occurrence.range.start.line);
      }

      if (!resolvedSymbol) {
        continue;
      }

      if (
        resolvedSymbol.fileId === occurrence.fileId &&
        resolvedSymbol.range.start.line === occurrence.range.start.line &&
        resolvedSymbol.range.start.col === occurrence.range.start.col &&
        resolvedSymbol.range.end.col === occurrence.range.end.col
      ) {
        continue;
      }

      const key = `${resolvedSymbol.symbolId}:${occurrence.fileId}:${occurrence.range.start.line}:${occurrence.range.start.col}`;
      if (refDedupe.has(key)) {
        continue;
      }
      refDedupe.add(key);

      references.push({
        refId: `ref:${resolvedSymbol.symbolId}:${occurrence.fileId}:${occurrence.range.start.line}:${occurrence.range.start.col}`,
        symbolId: resolvedSymbol.symbolId,
        name: occurrence.name,
        fileId: occurrence.fileId,
        languageContext: occurrence.languageContext,
        range: occurrence.range,
        isDefinition: false,
      });
    }
  }

  references.sort((a, b) => {
    if (a.symbolId !== b.symbolId) {
      return a.symbolId.localeCompare(b.symbolId);
    }
    if (a.fileId !== b.fileId) {
      return a.fileId.localeCompare(b.fileId);
    }
    if (a.range.start.line !== b.range.start.line) {
      return a.range.start.line - b.range.start.line;
    }
    return a.range.start.col - b.range.start.col;
  });

  const viewerRoot = path.join(repoRoot, config.publicGeneratedRoot, versionDir, VIEWER_ROOT);
  const filesRoot = path.join(viewerRoot, "files");
  const symbolsRoot = path.join(viewerRoot, "symbols");

  await fs.mkdir(filesRoot, { recursive: true });
  await fs.mkdir(symbolsRoot, { recursive: true });

  for (const filePayload of filePayloads) {
    const resolvedIncludes = filePayload.includes.map((inc) => ({
      ...inc,
      target: resolveIncludeTarget({
        literal: inc.literal,
        sourcePath: files.find((f) => f.fileId === filePayload.fileId)?.sourcePath || "",
        fileIdByRealPath,
        packageStates,
        packageAliasByPackageName,
      }),
    }));

    const legacyAnchors = filePayload.symbols
      .filter((symbol) => typeof symbol.legacyAnchor === "string" && symbol.legacyAnchor.length > 0)
      .map((symbol) => ({
        anchor: symbol.legacyAnchor,
        symbolId: symbol.symbolId,
      }));

    const payload = {
      schemaVersion: SCHEMA_VERSION,
      versionDir,
      fileId: filePayload.fileId,
      fileKey: filePayload.fileKey,
      routePath: filePayload.routePath,
      language: filePayload.language,
      lineCount: filePayload.lineCount,
      source: filePayload.source,
      includes: resolvedIncludes,
      embeddedBlocks: filePayload.embeddedBlocks,
      outline: filePayload.outline,
      symbolIds: filePayload.symbols.map((symbol) => symbol.symbolId),
      legacyAnchors,
    };

    const outPath = path.join(filesRoot, `${filePayload.fileKey}.json`);
    await writeJson(outPath, payload);
  }

  const symbolChunkPayloads = buildSymbolChunkPayloads(versionDir, symbols, references);
  if (symbolChunkPayloads.length === 0) {
    return {
      versionDir,
      ok: false,
      reason: "no symbols generated",
    };
  }

  const oldChunkFiles = await fs.readdir(symbolsRoot, { withFileTypes: true });
  for (const entry of oldChunkFiles) {
    if (!entry.isFile()) {
      continue;
    }
    if (/^(all|symbol-index|symbol-\d+)\.json$/i.test(entry.name)) {
      try {
        await fs.unlink(path.join(symbolsRoot, entry.name));
      } catch {
        // Ignore cleanup failures (e.g., file lock on Windows) and overwrite new outputs.
      }
    }
  }

  for (const payload of symbolChunkPayloads) {
    await writeJson(path.join(symbolsRoot, `${payload.chunkKey}.json`), payload);
  }

  const symbolChunks = symbolChunkPayloads.map((payload) => ({
    chunkKey: payload.chunkKey,
    path: `/${toPosixPath(path.posix.join("generated", versionDir, VIEWER_ROOT, "symbols", `${payload.chunkKey}.json`))}`,
    symbolCount: payload.symbols.length,
    referenceCount: payload.references.length,
  }));

  const generatedAt = new Date().toISOString();
  const buildVersion = buildLocalBuildVersion();
  const symbolIndexPath = `/${toPosixPath(path.posix.join("generated", versionDir, VIEWER_ROOT, "symbols", "symbol-index.json"))}`;
  const symbolIndexPayload = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt,
    versionDir,
    buildVersion,
    kind: "shader-viewer-symbol-index",
    chunks: symbolChunks,
  };
  await writeJson(path.join(symbolsRoot, "symbol-index.json"), symbolIndexPayload);

  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt,
    versionDir,
    kind: "shader-viewer-index",
    files: filePayloads.map((filePayload) => ({
      fileId: filePayload.fileId,
      fileKey: filePayload.fileKey,
      routePath: filePayload.routePath,
      language: filePayload.language,
      lineCount: filePayload.lineCount,
      symbolCount: filePayload.symbols.length,
      outlineCount: filePayload.outline.length,
      includesCount: filePayload.includes.length,
    })),
    symbolChunks,
    symbolIndexPath,
    embeddedBlocks: embeddedBlocksAll,
    includeGraph: includesAll.map((inc) => ({
      sourceFileId: inc.sourceFileId,
      target: resolveIncludeTarget({
        literal: inc.literal,
        sourcePath: files.find((f) => f.fileId === inc.fileId)?.sourcePath || "",
        fileIdByRealPath,
        packageStates,
        packageAliasByPackageName,
      }),
      kind: inc.kind,
      languageContext: inc.languageContext,
      range: inc.range,
    })),
    builtinDocs: {
      semantics: SEMANTIC_DOCS,
      intrinsics: INTRINSIC_DOCS,
    },
  };

  await writeJson(path.join(viewerRoot, "manifest.json"), manifest);

  return {
    versionDir,
    ok: true,
    fileCount: filePayloads.length,
    symbolCount: symbols.length,
    referenceCount: references.length,
    outPath: toPosixPath(path.join(viewerRoot, "manifest.json")),
  };
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const config = await loadGeneratedPipelineConfig(repoRoot);
  const generatedRoot = path.join(repoRoot, config.generatedRoot);

  if (!(await exists(generatedRoot))) {
    process.stdout.write(`[shader-viewer-index] skip: missing ${toPosixPath(generatedRoot)}\n`);
    return;
  }

  const versions = await listVersionDirs(generatedRoot, getVersionDirRegex(config));

  if (versions.length === 0) {
    process.stdout.write("[shader-viewer-index] skip: no matching version dirs under generated root\n");
    return;
  }

  const results = [];
  for (const versionDir of versions) {
    // eslint-disable-next-line no-await-in-loop
    const result = await generateForVersion({ repoRoot, versionDir, config });
    results.push(result);
  }

  for (const result of results) {
    if (!result.ok) {
      process.stdout.write(`[shader-viewer-index] skip ${result.versionDir}: ${result.reason}\n`);
      continue;
    }
    process.stdout.write(
      `[shader-viewer-index] wrote ${result.outPath} (files=${result.fileCount}, symbols=${result.symbolCount}, refs=${result.referenceCount})\n`,
    );
  }
}

main().catch((error) => {
  process.stderr.write(`[shader-viewer-index] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
