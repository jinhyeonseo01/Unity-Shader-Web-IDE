import type {
  PreprocessActiveDefine,
  PreprocessBranchFrame,
  PreprocessIncludeDirective,
  PreprocessLineState,
  PreprocessState,
} from "../types";

export type PersistedPrecisePreprocessSnapshot = {
  activeLines: number[];
  inactiveLines: number[];
  externalDefines: string[];
  defines: string[];
  activeDefineTable: PreprocessActiveDefine[];
  includeDirectives: PreprocessIncludeDirective[];
  hasUnbalancedConditionals: boolean;
  branchFrames: PreprocessBranchFrame[];
  lineStates: PreprocessLineState[];
};

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function sortNumbers(values: Iterable<number>): number[] {
  return [...values]
    .map((value) => Math.max(0, Math.floor(Number(value) || 0)))
    .filter((value) => value > 0)
    .sort((left, right) => left - right);
}

function sortStrings(values: Iterable<string>): string[] {
  return [...values]
    .map((value) => String(value || "").trim())
    .filter(Boolean)
    .sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
}

function normalizeActiveDefine(descriptor: PreprocessActiveDefine): PreprocessActiveDefine {
  return {
    name: String(descriptor.name || "").trim(),
    source: descriptor.source,
    kind: descriptor.kind,
    originFileId: descriptor.originFileId ? String(descriptor.originFileId) : null,
    line: descriptor.line === null ? null : Math.max(1, Math.floor(Number(descriptor.line) || 0)),
    guardExpr: descriptor.guardExpr ? String(descriptor.guardExpr) : null,
    replacementText: descriptor.replacementText ? String(descriptor.replacementText) : null,
    parameters: descriptor.parameters ? [...descriptor.parameters].map((value) => String(value || "").trim()) : null,
  };
}

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function assertBranchState(value: unknown, label: string): asserts value is "active" | "inactive" {
  assert(value === "active" || value === "inactive", `${label}: invalid branchState`);
}

function assertNullableString(value: unknown, label: string): asserts value is string | null {
  assert(value === null || typeof value === "string", `${label}: expected string | null`);
}

function assertNumberArray(values: unknown, label: string): asserts values is number[] {
  assert(Array.isArray(values), `${label}: expected array`);
  for (const value of values) {
    assert(Number.isInteger(value) && value > 0, `${label}: expected positive integer array`);
  }
}

function assertStringArray(values: unknown, label: string): asserts values is string[] {
  assert(Array.isArray(values), `${label}: expected array`);
  for (const value of values) {
    assert(typeof value === "string" && value.trim().length > 0, `${label}: expected non-empty string array`);
  }
}

export function serializePrecisePreprocessSnapshot(state: PreprocessState): PersistedPrecisePreprocessSnapshot {
  return {
    activeLines: sortNumbers(state.activeLines),
    inactiveLines: sortNumbers(state.inactiveLines),
    externalDefines: sortStrings(state.externalDefines),
    defines: sortStrings(state.defines),
    activeDefineTable: [...state.activeDefineTable.values()]
      .map((descriptor) => normalizeActiveDefine(descriptor))
      .sort((left, right) => left.name.localeCompare(right.name, "en", { sensitivity: "base" })),
    includeDirectives: [...state.includeDirectives]
      .map((directive) => ({
        line: Math.max(1, Math.floor(Number(directive.line) || 0)),
        literal: String(directive.literal || ""),
        kind: directive.kind,
        active: !!directive.active,
        targetFileId: directive.targetFileId ? String(directive.targetFileId) : null,
      }))
      .sort((left, right) => left.line - right.line),
    hasUnbalancedConditionals: !!state.hasUnbalancedConditionals,
    branchFrames: [...state.branchFrames]
      .map((frame) => ({
        startLine: Math.max(1, Math.floor(Number(frame.startLine) || 0)),
        endLine: Math.max(1, Math.floor(Number(frame.endLine) || 0)),
        directive: frame.directive,
        guardExpr: frame.guardExpr ? String(frame.guardExpr) : null,
        branchState: frame.branchState,
      }))
      .sort((left, right) => left.startLine - right.startLine || left.endLine - right.endLine),
    lineStates: [...state.lineStates.values()]
      .map((lineState) => ({
        line: Math.max(1, Math.floor(Number(lineState.line) || 0)),
        branchState: lineState.branchState,
        guardExpr: lineState.guardExpr ? String(lineState.guardExpr) : null,
      }))
      .sort((left, right) => left.line - right.line),
  };
}

export function deserializePrecisePreprocessSnapshot(input: unknown): PreprocessState {
  assertPersistedPrecisePreprocessSnapshot(input);
  const activeDefineTable = new Map<string, PreprocessActiveDefine>();
  for (const descriptor of input.activeDefineTable) {
    activeDefineTable.set(descriptor.name, {
      ...descriptor,
      parameters: descriptor.parameters ? [...descriptor.parameters] : null,
    });
  }
  const defines = new Set<string>(input.defines);
  const descriptorNames = new Set<string>(activeDefineTable.keys());
  assert(defines.size === descriptorNames.size, "snapshot.defines must match activeDefineTable names");
  for (const name of defines) {
    assert(descriptorNames.has(name), `snapshot.defines missing active descriptor: ${name}`);
  }
  const activeLines = new Set<number>(input.activeLines);
  const inactiveLines = new Set<number>(input.inactiveLines);
  return {
    activeLines,
    inactiveLines,
    externalDefines: new Set<string>(input.externalDefines),
    defines,
    activeDefineTable,
    includeDirectives: input.includeDirectives.map((directive) => ({ ...directive })),
    hasUnbalancedConditionals: input.hasUnbalancedConditionals,
    branchFrames: input.branchFrames.map((frame) => ({ ...frame })),
    lineStates: new Map<number, PreprocessLineState>(
      input.lineStates.map((lineState) => [lineState.line, { ...lineState }]),
    ),
  };
}

export function hashPersistedPrecisePreprocessSnapshot(
  input: PersistedPrecisePreprocessSnapshot | PreprocessState,
): string {
  const normalized = "activeLines" in input && Array.isArray(input.activeLines)
    ? input
    : serializePrecisePreprocessSnapshot(input as PreprocessState);
  return hashString(JSON.stringify(normalized));
}

export function assertPersistedPrecisePreprocessSnapshot(
  input: unknown,
): asserts input is PersistedPrecisePreprocessSnapshot {
  assert(!!input && typeof input === "object", "snapshot: expected object");
  const snapshot = input as PersistedPrecisePreprocessSnapshot;
  assertNumberArray(snapshot.activeLines, "snapshot.activeLines");
  assertNumberArray(snapshot.inactiveLines, "snapshot.inactiveLines");
  assertStringArray(snapshot.externalDefines, "snapshot.externalDefines");
  assertStringArray(snapshot.defines, "snapshot.defines");
  assert(Array.isArray(snapshot.activeDefineTable), "snapshot.activeDefineTable: expected array");
  for (const [index, descriptor] of snapshot.activeDefineTable.entries()) {
    assert(!!descriptor && typeof descriptor === "object", `snapshot.activeDefineTable[${index}]: expected object`);
    assert(typeof descriptor.name === "string" && descriptor.name.trim().length > 0, `snapshot.activeDefineTable[${index}].name`);
    assert(descriptor.source === "external" || descriptor.source === "directive", `snapshot.activeDefineTable[${index}].source`);
    assert(
      descriptor.kind === "external" || descriptor.kind === "object" || descriptor.kind === "function",
      `snapshot.activeDefineTable[${index}].kind`,
    );
    assertNullableString(descriptor.originFileId, `snapshot.activeDefineTable[${index}].originFileId`);
    assert(descriptor.line === null || (Number.isInteger(descriptor.line) && descriptor.line > 0), `snapshot.activeDefineTable[${index}].line`);
    assertNullableString(descriptor.guardExpr, `snapshot.activeDefineTable[${index}].guardExpr`);
    assertNullableString(descriptor.replacementText, `snapshot.activeDefineTable[${index}].replacementText`);
    assert(
      descriptor.parameters === null || (
        Array.isArray(descriptor.parameters)
        && descriptor.parameters.every((value) => typeof value === "string")
      ),
      `snapshot.activeDefineTable[${index}].parameters`,
    );
  }
  assert(Array.isArray(snapshot.includeDirectives), "snapshot.includeDirectives: expected array");
  for (const [index, directive] of snapshot.includeDirectives.entries()) {
    assert(!!directive && typeof directive === "object", `snapshot.includeDirectives[${index}]`);
    assert(Number.isInteger(directive.line) && directive.line > 0, `snapshot.includeDirectives[${index}].line`);
    assert(typeof directive.literal === "string", `snapshot.includeDirectives[${index}].literal`);
    assert(directive.kind === "include" || directive.kind === "include_with_pragmas", `snapshot.includeDirectives[${index}].kind`);
    assert(typeof directive.active === "boolean", `snapshot.includeDirectives[${index}].active`);
    assertNullableString(directive.targetFileId ?? null, `snapshot.includeDirectives[${index}].targetFileId`);
  }
  assert(typeof snapshot.hasUnbalancedConditionals === "boolean", "snapshot.hasUnbalancedConditionals");
  assert(Array.isArray(snapshot.branchFrames), "snapshot.branchFrames: expected array");
  for (const [index, frame] of snapshot.branchFrames.entries()) {
    assert(!!frame && typeof frame === "object", `snapshot.branchFrames[${index}]`);
    assert(Number.isInteger(frame.startLine) && frame.startLine > 0, `snapshot.branchFrames[${index}].startLine`);
    assert(Number.isInteger(frame.endLine) && frame.endLine > 0, `snapshot.branchFrames[${index}].endLine`);
    assert(["if", "ifdef", "ifndef", "elif", "else", "region"].includes(frame.directive), `snapshot.branchFrames[${index}].directive`);
    assertNullableString(frame.guardExpr, `snapshot.branchFrames[${index}].guardExpr`);
    assertBranchState(frame.branchState, `snapshot.branchFrames[${index}].branchState`);
  }
  assert(Array.isArray(snapshot.lineStates), "snapshot.lineStates: expected array");
  for (const [index, lineState] of snapshot.lineStates.entries()) {
    assert(!!lineState && typeof lineState === "object", `snapshot.lineStates[${index}]`);
    assert(Number.isInteger(lineState.line) && lineState.line > 0, `snapshot.lineStates[${index}].line`);
    assertBranchState(lineState.branchState, `snapshot.lineStates[${index}].branchState`);
    assertNullableString(lineState.guardExpr, `snapshot.lineStates[${index}].guardExpr`);
  }
}
