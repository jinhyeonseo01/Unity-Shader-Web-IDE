import {
  analyzeTypeCompatibility as analyzeSharedTypeCompatibility,
  typeDistance as sharedTypeDistance,
} from "../../shared/callable-ranking-core.js";
import { normalizeTypeName, parseNumericType } from "./type-system";

type NumericFamily = "bool" | "signed-int" | "unsigned-int" | "float";

type NumericTypeInfo = {
  base: string;
  rows: number;
  cols: number;
  family: NumericFamily;
  rank: number;
};

function toNumericTypeInfo(typeName: string | null): NumericTypeInfo | null {
  const parsed = parseNumericType(typeName);
  if (!parsed) return null;
  const base = parsed.base.toLowerCase();
  const common = {
    base,
    rows: parsed.rows,
    cols: parsed.cols,
  };
  switch (base) {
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

function formatNumericType(base: string, rows: number, cols: number): string {
  if (rows <= 1 && cols <= 1) return base;
  if (cols <= 1) return `${base}${rows}`;
  return `${base}${rows}x${cols}`;
}

function shapesMatch(left: NumericTypeInfo, right: NumericTypeInfo): boolean {
  return left.rows === right.rows && left.cols === right.cols;
}

function canBroadcastScalarShape(left: NumericTypeInfo, right: NumericTypeInfo): boolean {
  if (left.family === "bool" || right.family === "bool") return false;
  return mergeShapes(left, right) !== null;
}

export type TypeCompatibilityScore = {
  strongMismatch: 0 | 1;
  unknownEvidence: 0 | 1;
  numericConversionCost: number;
};

function mergeShapes(left: NumericTypeInfo, right: NumericTypeInfo): { rows: number; cols: number } | null {
  if (shapesMatch(left, right)) return { rows: left.rows, cols: left.cols };
  const leftScalar = left.rows === 1 && left.cols === 1;
  const rightScalar = right.rows === 1 && right.cols === 1;
  if (leftScalar && !rightScalar) return { rows: right.rows, cols: right.cols };
  if (rightScalar && !leftScalar) return { rows: left.rows, cols: left.cols };
  return null;
}

function pickPromotedBase(left: NumericTypeInfo, right: NumericTypeInfo): string | null {
  if (left.family === "bool" || right.family === "bool") {
    return left.family === "bool" && right.family === "bool" ? "bool" : null;
  }
  if (left.family === "float" || right.family === "float") {
    const floatRank = Math.max(
      left.family === "float" ? left.rank : 1,
      right.family === "float" ? right.rank : 1,
    );
    if (floatRank >= 3) return "double";
    if (floatRank === 2) return "float";
    if (floatRank === 1) return "half";
    return "min16float";
  }
  if (left.family === right.family) {
    if (left.family === "unsigned-int") {
      return Math.max(left.rank, right.rank) > 0 ? "uint" : "min16uint";
    }
    if (left.family === "signed-int") {
      return Math.max(left.rank, right.rank) > 0 ? "int" : "min16int";
    }
  }
  if (
    (left.family === "signed-int" && right.family === "unsigned-int")
    || (left.family === "unsigned-int" && right.family === "signed-int")
  ) {
    return "int";
  }
  return null;
}

export function typeDistance(expectedType: string | null, actualType: string | null): number {
  return sharedTypeDistance(expectedType, actualType);
}

export function analyzeTypeCompatibility(
  expectedType: string | null,
  actualType: string | null,
): TypeCompatibilityScore {
  return analyzeSharedTypeCompatibility(expectedType, actualType);
}

export function inferBinaryExpressionResultType(
  leftType: string | null,
  rightType: string | null,
  operator: string,
): string | null {
  const left = toNumericTypeInfo(leftType);
  const right = toNumericTypeInfo(rightType);
  if (!left || !right) return null;
  const shape = mergeShapes(left, right);
  if (!shape) return null;

  if (operator === "&&" || operator === "||" || operator === "==" || operator === "!=" || operator === "<" || operator === ">" || operator === "<=" || operator === ">=") {
    return formatNumericType("bool", shape.rows, shape.cols);
  }

  if (operator === "&" || operator === "|" || operator === "^" || operator === "<<" || operator === ">>") {
    if (left.family === "float" || right.family === "float") return null;
  }

  const base = pickPromotedBase(left, right);
  if (!base) return null;
  return formatNumericType(base, shape.rows, shape.cols);
}

export function inferConditionalExpressionResultType(
  whenTrueType: string | null,
  whenFalseType: string | null,
): string | null {
  const normalizedTrue = normalizeTypeName(whenTrueType);
  const normalizedFalse = normalizeTypeName(whenFalseType);
  if (!normalizedTrue || !normalizedFalse) return null;
  if (normalizedTrue === normalizedFalse) return normalizedTrue;

  const trueInfo = toNumericTypeInfo(normalizedTrue);
  const falseInfo = toNumericTypeInfo(normalizedFalse);
  if (!trueInfo || !falseInfo) return null;
  const shape = mergeShapes(trueInfo, falseInfo);
  if (!shape) return null;
  const base = pickPromotedBase(trueInfo, falseInfo);
  if (!base) return null;
  return formatNumericType(base, shape.rows, shape.cols);
}
