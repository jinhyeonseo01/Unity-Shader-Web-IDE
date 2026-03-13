export type CallableLikeSymbol = {
  symbolId: string;
  fileId: string;
  kind?: string | null;
  scopeId?: string | null;
  signature?: string | null;
  sourceKind?: string | null;
  builtin?: boolean;
  range?: {
    start?: {
      line?: number | null;
    } | null;
  } | null;
};

export type TypeCompatibilityScore = {
  strongMismatch: 0 | 1;
  unknownEvidence: 0 | 1;
  numericConversionCost: number;
};

export type CallableSignatureInfo = {
  rawSegments: string[] | null;
  variadic: boolean;
  fixedCount: number | null;
  totalCount: number | null;
  fixedParamTypes: Array<string | null>;
  paramTypes: Array<string | null>;
  fixedParamHasDefault: boolean[];
  defaultedTrailingCount: number;
  minRequiredArgCount: number | null;
  maxAcceptedArgCount: number | null;
};

export type CallableSignatureMatch = {
  signatureInfo: CallableSignatureInfo;
  argCountPenalty: number;
  strongMismatchCount: number;
  unknownEvidenceCount: number;
  numericConversionCost: number;
  defaultConsumptionPenalty: number;
};

export type CallableRankTuple = [number, number, number, number, number, number, number, number, string];

export type CallableRankResult = {
  builtinPenalty: number;
  variadicPenalty: number;
  tuple: CallableRankTuple;
};

export type CallableRankContext = {
  argCount?: number | null;
  argTypes?: Array<string | null> | null;
  currentFileId?: string | null;
  currentLine?: number | null;
  scopeChain?: string[] | null;
  includeTargets?: Iterable<string> | null;
};

export type TopLevelCommaSegment = {
  text: string;
  start: number;
  end: number;
};

export type SameLineCallEvidence = {
  recoverable: boolean;
  argCount: number | null;
  argTypes: Array<string | null> | null;
};

export function normalizeCallableTypeName(typeName: string | null | undefined): string | null;
export function splitTopLevelCommaSegments(input: string): TopLevelCommaSegment[];
export function parseCallableSignatureInfo(signature: string | null | undefined): CallableSignatureInfo;
export function parseParamCountFromSignature(signature: string | null | undefined): number | null;
export function parseParamTypesFromSignature(signature: string | null | undefined): Array<string | null>;
export function analyzeCallableSignatureMatch(
  signature: string | null | undefined,
  argCount: number | null | undefined,
  argTypes?: Array<string | null> | null,
): CallableSignatureMatch;
export function typeDistance(expectedType: string | null | undefined, actualType: string | null | undefined): number;
export function analyzeTypeCompatibility(
  expectedType: string | null | undefined,
  actualType: string | null | undefined,
): TypeCompatibilityScore;
export function isCallableSymbolKind(kind: string | null | undefined): boolean;
export function buildCallableRankResult<T extends CallableLikeSymbol>(symbol: T, context?: CallableRankContext): CallableRankResult;
export function compareCallableRankResults(left: CallableRankResult, right: CallableRankResult): number;
export function sortCallableCandidates<T extends CallableLikeSymbol>(candidates: readonly T[], context?: CallableRankContext): T[];
export function selectBestCallableCandidate<T extends CallableLikeSymbol>(candidates: readonly T[], context?: CallableRankContext): T | null;
export function inferSimpleExpressionType(
  expression: string,
  options?: {
    resolveIdentifierType?: ((name: string) => string | null | undefined) | undefined;
    isKnownTypeName?: ((name: string) => boolean) | undefined;
  } | undefined,
): string | null;
export function extractSameLineCallEvidence(
  params: {
    lineText: string;
    identifierEndCol: number;
    resolveIdentifierType?: ((name: string) => string | null | undefined) | undefined;
    isKnownTypeName?: ((name: string) => boolean) | undefined;
  },
): SameLineCallEvidence;
