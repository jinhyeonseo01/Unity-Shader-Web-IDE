import {
  parseParamCountFromSignature as parseSharedParamCountFromSignature,
  parseParamTypesFromSignature as parseSharedParamTypesFromSignature,
  splitTopLevelCommaSegments as splitSharedTopLevelCommaSegments,
} from "../../shared/callable-ranking-core.js";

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

// Parse signature parameter types with light normalization for HLSL qualifiers/attributes.
export function parseParamTypesFromSignature(signature: string | undefined): Array<string | null> {
  return parseSharedParamTypesFromSignature(signature);
}
