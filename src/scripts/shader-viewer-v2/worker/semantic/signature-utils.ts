import {
  analyzeCallableSignatureMatch as analyzeSharedCallableSignatureMatch,
  parseCallableSignatureInfo as parseSharedCallableSignatureInfo,
  parseParamCountFromSignature as parseSharedParamCountFromSignature,
  parseParamTypesFromSignature as parseSharedParamTypesFromSignature,
  splitTopLevelCommaSegments as splitSharedTopLevelCommaSegments,
} from "../../shared/callable-ranking-core.js";
import type { CallableSignatureInfo, CallableSignatureMatch } from "../../shared/callable-ranking-core.js";

export type TopLevelSegment = {
  text: string;
  start: number;
  end: number;
};

// Split comma-separated text while preserving nested () [] {} groups.
export function splitTopLevelCommaSegments(input: string): TopLevelSegment[] {
  return splitSharedTopLevelCommaSegments(input);
}

export function parseParamCountFromSignature(signature: string | undefined): number | null {
  return parseSharedParamCountFromSignature(signature);
}

export function parseCallableSignatureInfo(signature: string | undefined): CallableSignatureInfo {
  return parseSharedCallableSignatureInfo(signature);
}

// Parse signature parameter types with light normalization for HLSL qualifiers/attributes.
export function parseParamTypesFromSignature(signature: string | undefined): Array<string | null> {
  return parseSharedParamTypesFromSignature(signature);
}

export function analyzeCallableSignatureMatch(
  signature: string | undefined,
  argCount: number | null | undefined,
  argTypes?: Array<string | null> | null,
): CallableSignatureMatch {
  return analyzeSharedCallableSignatureMatch(signature, argCount, argTypes);
}
