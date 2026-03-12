function normalizeCallableTypeName(typeName) {
  const normalized = String(typeName || "")
    .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major|nointerpolation|linear|centroid|sample)\b/g, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/[?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return null;
  const tokens = normalized.split(" ");
  return tokens[tokens.length - 1] || null;
}

function parseNumericType(typeName) {
  const normalized = normalizeCallableTypeName(typeName);
  if (!normalized) return null;
  const matrix = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])x([2-4])$/i.exec(normalized);
  if (matrix) {
    return {
      base: matrix[1].toLowerCase(),
      rows: Number(matrix[2]),
      cols: Number(matrix[3]),
    };
  }
  const vector = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])$/i.exec(normalized);
  if (vector) {
    return {
      base: vector[1].toLowerCase(),
      rows: Number(vector[2]),
      cols: 1,
    };
  }
  const scalar = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)$/i.exec(normalized);
  if (scalar) {
    return {
      base: scalar[1].toLowerCase(),
      rows: 1,
      cols: 1,
    };
  }
  return null;
}

function stripOuterParens(expression) {
  let text = String(expression || "").trim();
  while (text.startsWith("(") && text.endsWith(")")) {
    let depth = 0;
    let wrapsWhole = true;
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      if (ch === "(") depth += 1;
      else if (ch === ")") depth -= 1;
      if (depth === 0 && i < text.length - 1) {
        wrapsWhole = false;
        break;
      }
    }
    if (!wrapsWhole) break;
    text = text.slice(1, -1).trim();
  }
  return text;
}

function stripLineComment(lineText) {
  const input = String(lineText || "");
  let inString = false;
  let quote = "";
  let escaped = false;
  for (let i = 0; i < input.length - 1; i += 1) {
    const ch = input[i];
    const next = input[i + 1];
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
    if (ch === "/" && next === "/") {
      return input.slice(0, i);
    }
  }
  return input;
}

export function splitTopLevelCommaSegments(input) {
  const text = String(input || "");
  const segments = [];
  let start = 0;
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  let inString = false;
  let escaped = false;
  let quote = "";

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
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
      text: text.slice(start, i),
      start,
      end: i,
    });
    start = i + 1;
  }

  segments.push({
    text: text.slice(start),
    start,
    end: text.length,
  });
  return segments;
}

function parseSignatureSegments(signature) {
  const text = String(signature || "").trim();
  if (!text) return null;
  const start = text.indexOf("(");
  const end = text.lastIndexOf(")");
  if (start < 0 || end <= start) return null;
  const inside = text.slice(start + 1, end).trim();
  if (!inside || inside === "void") return [];
  return splitTopLevelCommaSegments(inside)
    .map((item) => item.text.trim())
    .filter(Boolean);
}

function parseParamTypeFromSegment(raw) {
  const noDefault = String(raw || "").replace(/\s*=\s*.+$/, "").trim();
  const noSemantic = noDefault.replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/, "").trim();
  const noAttrs = noSemantic.replace(/\[[^\]]+\]\s*/g, "").trim();
  const words = noAttrs.split(/\s+/).filter(Boolean);
  if (words.length === 0) return null;
  const paramName = words.at(-1) || "";
  const typeWords = words
    .slice(0, -1)
    .filter((word) => !/^(in|out|inout|uniform|const|precise|volatile|row_major|column_major|nointerpolation|linear|centroid|sample)$/i.test(word));
  if (typeWords.length === 0) {
    return /^[A-Za-z_][A-Za-z0-9_]*$/.test(paramName) ? normalizeCallableTypeName(paramName) : null;
  }
  return normalizeCallableTypeName(typeWords.join(" "));
}

function getSignatureParamInfo(signature) {
  const segments = parseSignatureSegments(signature);
  if (segments === null) {
    return {
      rawSegments: null,
      variadic: false,
      fixedCount: null,
      totalCount: null,
      fixedParamTypes: [],
      paramTypes: [],
    };
  }
  const variadic = segments.some((segment) => /\.\.\./.test(segment));
  const fixedSegments = segments.filter((segment) => !/\.\.\./.test(segment));
  return {
    rawSegments: segments,
    variadic,
    fixedCount: fixedSegments.length,
    totalCount: segments.length,
    fixedParamTypes: fixedSegments.map(parseParamTypeFromSegment),
    paramTypes: segments.map(parseParamTypeFromSegment),
  };
}

export function parseParamCountFromSignature(signature) {
  return getSignatureParamInfo(signature).totalCount;
}

export function parseParamTypesFromSignature(signature) {
  return getSignatureParamInfo(signature).paramTypes;
}

function toNumericTypeInfo(typeName) {
  const parsed = parseNumericType(typeName);
  if (!parsed) return null;
  const common = {
    base: parsed.base,
    rows: parsed.rows,
    cols: parsed.cols,
  };
  switch (parsed.base) {
    case "bool":
      return { ...common, family: "bool", rank: 0 };
    case "min16int":
      return { ...common, family: "signed-int", rank: 0 };
    case "int":
      return { ...common, family: "signed-int", rank: 1 };
    case "min16uint":
      return { ...common, family: "unsigned-int", rank: 0 };
    case "uint":
      return { ...common, family: "unsigned-int", rank: 1 };
    case "min16float":
      return { ...common, family: "float", rank: 0 };
    case "half":
      return { ...common, family: "float", rank: 1 };
    case "float":
      return { ...common, family: "float", rank: 2 };
    case "double":
      return { ...common, family: "float", rank: 3 };
    default:
      return null;
  }
}

function formatNumericType(base, rows, cols) {
  if (rows <= 1 && cols <= 1) return base;
  if (cols <= 1) return `${base}${rows}`;
  return `${base}${rows}x${cols}`;
}

function shapesMatch(left, right) {
  return left.rows === right.rows && left.cols === right.cols;
}

function mergeShapes(left, right) {
  if (shapesMatch(left, right)) return { rows: left.rows, cols: left.cols };
  const leftScalar = left.rows === 1 && left.cols === 1;
  const rightScalar = right.rows === 1 && right.cols === 1;
  if (leftScalar && !rightScalar) return { rows: right.rows, cols: right.cols };
  if (rightScalar && !leftScalar) return { rows: left.rows, cols: left.cols };
  return null;
}

function canBroadcastScalarShape(left, right) {
  if (left.family === "bool" || right.family === "bool") return false;
  return mergeShapes(left, right) !== null;
}

export function typeDistance(expectedType, actualType) {
  const expected = normalizeCallableTypeName(expectedType);
  const actual = normalizeCallableTypeName(actualType);
  if (!expected || !actual) return 4;
  if (expected === actual) return 0;

  const expectedInfo = toNumericTypeInfo(expected);
  const actualInfo = toNumericTypeInfo(actual);
  if (!expectedInfo || !actualInfo) return 8;
  if (!shapesMatch(expectedInfo, actualInfo)) {
    if (!canBroadcastScalarShape(expectedInfo, actualInfo)) return 10;
    const mergedShape = mergeShapes(expectedInfo, actualInfo);
    if (!mergedShape) return 10;
    const expectedBroadcast = formatNumericType(expectedInfo.base, mergedShape.rows, mergedShape.cols);
    const actualBroadcast = formatNumericType(actualInfo.base, mergedShape.rows, mergedShape.cols);
    return 2 + typeDistance(expectedBroadcast, actualBroadcast);
  }
  if (expectedInfo.family === "bool" || actualInfo.family === "bool") {
    return expectedInfo.family === actualInfo.family ? 0 : 12;
  }
  if (expectedInfo.family === actualInfo.family) {
    if (expectedInfo.base === actualInfo.base) return 0;
    if (actualInfo.rank <= expectedInfo.rank) {
      return 1 + (expectedInfo.rank - actualInfo.rank);
    }
    return 3 + (actualInfo.rank - expectedInfo.rank) * 2;
  }
  if (expectedInfo.family === "float" && (actualInfo.family === "signed-int" || actualInfo.family === "unsigned-int")) {
    return 4 + Math.max(0, expectedInfo.rank - actualInfo.rank);
  }
  if ((expectedInfo.family === "signed-int" || expectedInfo.family === "unsigned-int") && actualInfo.family === "float") {
    return 8 + Math.max(0, actualInfo.rank - expectedInfo.rank);
  }
  if (
    (expectedInfo.family === "signed-int" && actualInfo.family === "unsigned-int")
    || (expectedInfo.family === "unsigned-int" && actualInfo.family === "signed-int")
  ) {
    return 5 + Math.abs(expectedInfo.rank - actualInfo.rank);
  }
  return 8;
}

export function analyzeTypeCompatibility(expectedType, actualType) {
  const expected = normalizeCallableTypeName(expectedType);
  const actual = normalizeCallableTypeName(actualType);
  if (!expected || !actual) {
    return {
      strongMismatch: 0,
      unknownEvidence: 1,
      numericConversionCost: 0,
    };
  }
  if (expected === actual) {
    return {
      strongMismatch: 0,
      unknownEvidence: 0,
      numericConversionCost: 0,
    };
  }

  const expectedInfo = toNumericTypeInfo(expected);
  const actualInfo = toNumericTypeInfo(actual);
  if (!expectedInfo || !actualInfo) {
    if (!expectedInfo && !actualInfo) {
      return {
        strongMismatch: 1,
        unknownEvidence: 0,
        numericConversionCost: 0,
      };
    }
    return {
      strongMismatch: 1,
      unknownEvidence: 0,
      numericConversionCost: typeDistance(expected, actual),
    };
  }

  if (!shapesMatch(expectedInfo, actualInfo)) {
    if (canBroadcastScalarShape(expectedInfo, actualInfo)) {
      return {
        strongMismatch: 0,
        unknownEvidence: 0,
        numericConversionCost: typeDistance(expected, actual),
      };
    }
    return {
      strongMismatch: 1,
      unknownEvidence: 0,
      numericConversionCost: typeDistance(expected, actual),
    };
  }

  if (expectedInfo.family === "bool" || actualInfo.family === "bool") {
    return {
      strongMismatch: expectedInfo.family === actualInfo.family ? 0 : 1,
      unknownEvidence: 0,
      numericConversionCost: expectedInfo.family === actualInfo.family ? typeDistance(expected, actual) : 0,
    };
  }

  return {
    strongMismatch: 0,
    unknownEvidence: 0,
    numericConversionCost: typeDistance(expected, actual),
  };
}

export function isCallableSymbolKind(kind) {
  return kind === "function" || kind === "macro" || kind === "intrinsic";
}

function isBuiltinSymbol(symbol) {
  return symbol?.builtin === true || symbol?.sourceKind === "builtin" || symbol?.fileId === "__builtin__";
}

function scopeDistance(scopeChain, scopeId) {
  if (!scopeChain || scopeChain.length === 0) return 0;
  const normalizedScopeId = String(scopeId || "").trim();
  if (!normalizedScopeId) return Number.MAX_SAFE_INTEGER;
  const index = scopeChain.indexOf(normalizedScopeId);
  return index >= 0 ? index : Number.MAX_SAFE_INTEGER;
}

function locality(symbol, currentFileId, includeTargets) {
  if (symbol.fileId === "__builtin__") return 3;
  if (symbol.fileId === currentFileId) return 0;
  if (includeTargets?.has(symbol.fileId)) return 1;
  return 2;
}

function buildMismatchTuple(symbol, argCount, argTypes) {
  if (argCount === null || argCount === undefined) return [0, 0, 0, 0];
  const signatureInfo = getSignatureParamInfo(symbol?.signature);
  if (signatureInfo.totalCount === null) return [50, 0, 1, 0];

  if (signatureInfo.variadic) {
    if (argCount < signatureInfo.fixedCount) {
      return [100 + ((signatureInfo.fixedCount - argCount) * 10), 0, 0, 0];
    }
  } else if (signatureInfo.totalCount !== argCount) {
    return [100 + (Math.abs(signatureInfo.totalCount - argCount) * 10), 0, 0, 0];
  }

  if (!argTypes || argTypes.length === 0) return [0, 0, 0, 0];
  const paramTypes = signatureInfo.variadic ? signatureInfo.fixedParamTypes : signatureInfo.paramTypes;
  if (!signatureInfo.variadic && paramTypes.length !== argTypes.length) return [0, 0, 1, 0];

  let strongMismatchCount = 0;
  let unknownEvidenceCount = 0;
  let numericConversionCost = 0;
  const compareLength = Math.min(paramTypes.length, argTypes.length);
  for (let i = 0; i < compareLength; i += 1) {
    const compatibility = analyzeTypeCompatibility(paramTypes[i], argTypes[i]);
    strongMismatchCount += compatibility.strongMismatch;
    unknownEvidenceCount += compatibility.unknownEvidence;
    numericConversionCost += compatibility.numericConversionCost;
  }
  return [0, strongMismatchCount, unknownEvidenceCount, numericConversionCost];
}

export function buildCallableRankResult(symbol, context = {}) {
  const currentLine = Number.isFinite(context.currentLine) ? Number(context.currentLine) : 1;
  const includeTargets = context.includeTargets instanceof Set
    ? context.includeTargets
    : new Set(Array.from(context.includeTargets || []).map((value) => String(value || "").trim()).filter(Boolean));
  const mismatch = buildMismatchTuple(symbol, context.argCount ?? null, context.argTypes ?? null);
  return {
    builtinPenalty: isBuiltinSymbol(symbol) ? 1 : 0,
    variadicPenalty: /\.\.\./.test(String(symbol?.signature || "")) ? 1 : 0,
    tuple: [
      mismatch[0],
      mismatch[1],
      mismatch[2],
      mismatch[3],
      scopeDistance(context.scopeChain || null, symbol?.scopeId),
      locality(symbol, context.currentFileId || "", includeTargets),
      Math.abs((symbol?.range?.start?.line || currentLine) - currentLine),
      String(symbol?.symbolId || ""),
    ],
  };
}

export function compareCallableRankResults(left, right) {
  if (left.builtinPenalty !== right.builtinPenalty) return left.builtinPenalty - right.builtinPenalty;
  if (left.variadicPenalty !== right.variadicPenalty) return left.variadicPenalty - right.variadicPenalty;
  for (let i = 0; i < left.tuple.length - 1; i += 1) {
    if (left.tuple[i] !== right.tuple[i]) return left.tuple[i] - right.tuple[i];
  }
  return String(left.tuple[left.tuple.length - 1]).localeCompare(String(right.tuple[right.tuple.length - 1]));
}

export function sortCallableCandidates(candidates, context = {}) {
  const includeTargets = context.includeTargets instanceof Set
    ? context.includeTargets
    : new Set(Array.from(context.includeTargets || []).map((value) => String(value || "").trim()).filter(Boolean));
  const normalizedContext = {
    ...context,
    includeTargets,
  };
  return [...(candidates || [])].sort((left, right) => compareCallableRankResults(
    buildCallableRankResult(left, normalizedContext),
    buildCallableRankResult(right, normalizedContext),
  ));
}

export function selectBestCallableCandidate(candidates, context = {}) {
  const sorted = sortCallableCandidates(candidates, context);
  return sorted[0] || null;
}

export function inferSimpleExpressionType(expression, options = {}) {
  let expr = stripOuterParens(String(expression || "").trim());
  if (!expr) return null;
  expr = expr.replace(/^[!~+\-]+/, "").trim();
  if (!expr) return null;

  if (/^(true|false)$/i.test(expr)) return "bool";
  if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?h$/i.test(expr)) return "half";
  if (/^\d+(?:\.\d+)?(?:[eE][+-]?\d+)?f$/i.test(expr)) return "float";
  if (/^\d+\.\d+(?:[eE][+-]?\d+)?$/.test(expr)) return "float";
  if (/^\d+[uU]$/.test(expr)) return "uint";
  if (/^\d+$/.test(expr)) return "int";

  const constructorCall = /^([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(expr);
  if (constructorCall) {
    const ctorType = normalizeCallableTypeName(constructorCall[1]);
    if (parseNumericType(ctorType)) return ctorType;
    if (options.isKnownTypeName?.(ctorType)) return ctorType;
  }

  const swizzleMatch = /\.([xyzwrgba]{1,4})$/i.exec(expr);
  if (swizzleMatch) {
    const size = swizzleMatch[1].length;
    return size <= 1 ? "float" : `float${Math.min(4, size)}`;
  }

  const indexedIdentifier = /^([A-Za-z_][A-Za-z0-9_]*)(?:\[[^\]]*\]\s*)*$/.exec(expr);
  if (indexedIdentifier) {
    return normalizeCallableTypeName(options.resolveIdentifierType?.(indexedIdentifier[1]) || null);
  }

  return null;
}

export function extractSameLineCallEvidence(params) {
  const lineText = stripLineComment(params?.lineText || "");
  const identifierEndCol = Math.max(1, Number(params?.identifierEndCol || 1));
  const right = lineText.slice(identifierEndCol - 1);
  const openMatch = /^\s*\(/.exec(right);
  if (!openMatch) {
    return {
      recoverable: false,
      argCount: null,
      argTypes: null,
    };
  }

  const openIndex = identifierEndCol - 1 + openMatch[0].length - 1;
  let depth = 0;
  let inString = false;
  let quote = "";
  let escaped = false;
  let closeIndex = -1;
  for (let index = openIndex; index < lineText.length; index += 1) {
    const ch = lineText[index];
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
      depth += 1;
      continue;
    }
    if (ch !== ")") continue;
    depth = Math.max(0, depth - 1);
    if (depth === 0) {
      closeIndex = index;
      break;
    }
  }

  if (closeIndex < 0) {
    return {
      recoverable: false,
      argCount: null,
      argTypes: null,
    };
  }

  const inside = lineText.slice(openIndex + 1, closeIndex).trim();
  if (!inside) {
    return {
      recoverable: true,
      argCount: 0,
      argTypes: [],
    };
  }

  const argTexts = splitTopLevelCommaSegments(inside)
    .map((item) => item.text.trim())
    .filter(Boolean);
  return {
    recoverable: true,
    argCount: argTexts.length,
    argTypes: argTexts.map((item) => inferSimpleExpressionType(item, {
      resolveIdentifierType: params?.resolveIdentifierType,
      isKnownTypeName: params?.isKnownTypeName,
    })),
  };
}

export { normalizeCallableTypeName };
