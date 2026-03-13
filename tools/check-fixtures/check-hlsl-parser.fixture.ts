import {
  parseCallableSignatureInfo,
  selectBestCallableCandidate,
} from "../../src/scripts/shader-viewer-v2/shared/callable-ranking-core.js";
import { parseHlslWithFallback } from "../../src/scripts/shader-viewer-v2/worker/hlsl-parser";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function createSource(lines: string[]): string {
  return lines.join("\n");
}

function findLineContaining(source: string, snippet: string): number {
  const lines = source.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    if (lines[index].includes(snippet)) {
      return index + 1;
    }
  }
  throw new Error(`missing snippet: ${snippet}`);
}

function findSymbol(params: {
  result: ReturnType<typeof parseHlslWithFallback>;
  kind: string;
  name: string;
  line?: number;
}) {
  return params.result.symbols.find((symbol) => (
    symbol.kind === params.kind
    && symbol.name === params.name
    && (params.line ? symbol.range.start.line === params.line : true)
  )) || null;
}

function findReference(params: {
  result: ReturnType<typeof parseHlslWithFallback>;
  name: string;
  refKind: string;
  line: number;
}) {
  return params.result.references.find((reference) => (
    reference.name === params.name
    && reference.refKind === params.refKind
    && reference.range.start.line === params.line
  )) || null;
}

function testMultilineFunctionSignatureAndParameters(): void {
  const source = createSource([
    "float4 ShadeSurface(",
    "    float3 normalWS,",
    "    float2 uv : TEXCOORD0,",
    "    out float3 debugColor",
    ") : SV_Target",
    "{",
    "    debugColor = normalWS;",
    "    return float4(debugColor.xy, uv.x, 1);",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/MultilineSignature.hlsl",
    source,
  });

  const fn = findSymbol({ result, kind: "function", name: "ShadeSurface", line: 1 });
  assert(fn, "multiline signature should produce a function symbol");
  assert(fn.signature?.includes("float3 normalWS"), "function signature should preserve multiline parameters");

  const normal = findSymbol({ result, kind: "parameter", name: "normalWS", line: 2 });
  const uv = findSymbol({ result, kind: "parameter", name: "uv", line: 3 });
  const debugColor = findSymbol({ result, kind: "parameter", name: "debugColor", line: 4 });
  assert(normal?.containerSymbolId === fn.symbolId, "normalWS parameter should attach to the function symbol");
  assert(uv?.containerSymbolId === fn.symbolId, "uv parameter should attach to the function symbol");
  assert(debugColor?.containerSymbolId === fn.symbolId, "debugColor parameter should attach to the function symbol");
}

function testQualifierHeavyDeclarationsAndUsages(): void {
  const source = createSource([
    "static const float4 gColor = 0, gOther = 1;",
    "float ComputeLighting(float3 normalWS) {",
    "    return normalWS.x;",
    "}",
    "float4 ExampleSurface() : SV_Target {",
    "    uniform half2 localA = 0, localB = 1;",
    "    localA += localB;",
    "    return gColor + gOther + ComputeLighting(float3(localA.x, localB.y, 0)).xxxx;",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/DeclarationsAndUsage.hlsl",
    source,
  });

  const globalA = findSymbol({ result, kind: "variable", name: "gColor", line: 1 });
  const globalB = findSymbol({ result, kind: "variable", name: "gOther", line: 1 });
  const localA = findSymbol({ result, kind: "variable", name: "localA", line: 6 });
  const localB = findSymbol({ result, kind: "variable", name: "localB", line: 6 });
  const computeLighting = findSymbol({ result, kind: "function", name: "ComputeLighting", line: 2 });
  assert(globalA?.detail === "static const float4", "file-scope qualifier-heavy declaration should preserve its type detail");
  assert(globalB?.detail === "static const float4", "comma declarator at file scope should preserve shared type detail");
  assert(localA?.detail === "uniform half2", "local qualifier-heavy declaration should preserve its type detail");
  assert(localB?.detail === "uniform half2", "local comma declarator should preserve shared type detail");

  const writeLocalA = findReference({ result, name: "localA", refKind: "write", line: 7 });
  const readLocalB = findReference({ result, name: "localB", refKind: "read", line: 7 });
  const readGlobal = findReference({ result, name: "gColor", refKind: "read", line: 8 });
  const callCompute = findReference({ result, name: "ComputeLighting", refKind: "call", line: 8 });
  assert(writeLocalA?.resolvedSymbolId === localA?.symbolId, "write reference should resolve to the local variable symbol");
  assert(readLocalB?.resolvedSymbolId === localB?.symbolId, "read reference should resolve to the sibling local variable symbol");
  assert(readGlobal?.resolvedSymbolId === globalA?.symbolId, "read reference should resolve to the file-scope variable symbol");
  assert(callCompute?.resolvedSymbolId === computeLighting?.symbolId, "call reference should resolve to the function symbol");
  assert(callCompute?.resolvedOverloadKey === computeLighting?.signatureHash, "call reference should preserve the function overload key");
}

function testStructTypedefCbufferAndMacroFieldExpansion(): void {
  const source = createSource([
    "#define SURFACE_FIELDS float3 normalWS; float2 uv;",
    "typedef struct SurfaceData {",
    "    SURFACE_FIELDS",
    "    float value;",
    "} SurfaceDataAlias;",
    "",
    "cbuffer MaterialData {",
    "    float4 baseColor;",
    "    float roughness;",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/StructFields.hlsl",
    source,
  });

  const structSymbol = findSymbol({ result, kind: "struct", name: "SurfaceDataAlias" });
  const cbufferSymbol = findSymbol({ result, kind: "cbuffer", name: "MaterialData" });
  assert(structSymbol, "typedef struct alias should become the struct symbol name");
  assert(cbufferSymbol, "cbuffer declaration should produce a cbuffer symbol");

  const structNormal = result.symbols.find((symbol) => (
    symbol.kind === "field"
    && symbol.name === "normalWS"
    && symbol.containerSymbolId === structSymbol.symbolId
  )) || null;
  const structUv = result.symbols.find((symbol) => (
    symbol.kind === "field"
    && symbol.name === "uv"
    && symbol.containerSymbolId === structSymbol.symbolId
  )) || null;
  const structValue = result.symbols.find((symbol) => (
    symbol.kind === "field"
    && symbol.name === "value"
    && symbol.containerSymbolId === structSymbol.symbolId
  )) || null;
  const cbufferBaseColor = result.symbols.find((symbol) => (
    symbol.kind === "field"
    && symbol.name === "baseColor"
    && symbol.containerSymbolId === cbufferSymbol.symbolId
  )) || null;
  const cbufferRoughness = result.symbols.find((symbol) => (
    symbol.kind === "field"
    && symbol.name === "roughness"
    && symbol.containerSymbolId === cbufferSymbol.symbolId
  )) || null;
  assert(structNormal?.detail === "float3", "macro-expanded struct field should preserve float3 detail");
  assert(structUv?.detail === "float2", "macro-expanded struct field should preserve float2 detail");
  assert(structValue?.detail === "float", "direct struct field should be parsed");
  assert(cbufferBaseColor?.detail === "float4", "cbuffer field should preserve float4 detail");
  assert(cbufferRoughness?.detail === "float", "cbuffer field should preserve float detail");
}

function testMacroCallsMirrorMacroSignatureHash(): void {
  const source = createSource([
    "#define APPLY_LIGHTING(value) (value)",
    "float4 UseMacro() : SV_Target {",
    "    return APPLY_LIGHTING(float4(1, 1, 1, 1));",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/MacroCalls.hlsl",
    source,
  });

  const macroSymbol = findSymbol({ result, kind: "macro", name: "APPLY_LIGHTING", line: 1 });
  const macroCall = findReference({ result, name: "APPLY_LIGHTING", refKind: "call", line: 3 });
  assert(macroSymbol?.signatureHash, "macro symbol should carry a signature hash");
  assert(macroCall?.resolvedSymbolId === macroSymbol?.symbolId, "macro call should resolve to the macro symbol");
  assert(macroCall?.resolvedOverloadKey === macroSymbol?.signatureHash, "macro call should mirror the macro signature hash");
}

function testConstructorLikeCallsDoNotResolveToVariables(): void {
  const source = createSource([
    "float ExampleCtor() {",
    "    float h0 = 1;",
    "    float widened = half(h0);",
    "    return h0(1);",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/ConstructorLikeCalls.hlsl",
    source,
  });

  const h0Symbol = findSymbol({ result, kind: "variable", name: "h0", line: 2 });
  const readH0 = findReference({ result, name: "h0", refKind: "read", line: 3 });
  const badCall = findReference({ result, name: "h0", refKind: "call", line: 4 });
  assert(h0Symbol, "local variable should still be parsed");
  assert(readH0?.resolvedSymbolId === h0Symbol.symbolId, "constructor arguments should still keep ordinary variable reads");
  assert(!badCall, "constructor-like call syntax must not emit a call reference to a variable symbol");
}

function testCallOverloadWinnerPrefersUserTypeEvidence(): void {
  const source = createSource([
    "struct BRDFData { float3 diffuse; };",
    "struct Light { float3 color; };",
    "float3 LightingPhysicallyBased(BRDFData brdf, BRDFData brdf2, Light light) {",
    "    return 1;",
    "}",
    "float3 LightingPhysicallyBased(BRDFData brdf, float3 normalWS, float3 lightDir) {",
    "    return 0;",
    "}",
    "float3 Example(BRDFData brdf, Light light) {",
    "    return LightingPhysicallyBased(brdf, brdf, light);",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/OverloadUserTypeEvidence.hlsl",
    source,
  });

  const correct = findSymbol({ result, kind: "function", name: "LightingPhysicallyBased", line: 3 });
  const wrongNearby = findSymbol({ result, kind: "function", name: "LightingPhysicallyBased", line: 6 });
  const call = findReference({
    result,
    name: "LightingPhysicallyBased",
    refKind: "call",
    line: findLineContaining(source, "return LightingPhysicallyBased"),
  });
  assert(correct && wrongNearby, "both overloads should be present");
  assert(call?.resolvedSymbolId === correct.symbolId, "call ref should prefer the BRDFData/Light overload over the nearby float3 overload");
  assert(call?.resolvedOverloadKey === correct.signatureHash, "call ref overload key should mirror the chosen BRDFData overload hash");
}

function testCallOverloadWinnerPrefersNumericPromotion(): void {
  const source = createSource([
    "float SelectValue(float value) {",
    "    return value;",
    "}",
    "float SelectValue(int value) {",
    "    return value;",
    "}",
    "float Example(half probe) {",
    "    return SelectValue(probe);",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/OverloadNumericPromotion.hlsl",
    source,
  });

  const floatOverload = findSymbol({ result, kind: "function", name: "SelectValue", line: 1 });
  const intNearbyOverload = findSymbol({ result, kind: "function", name: "SelectValue", line: 4 });
  const call = findReference({
    result,
    name: "SelectValue",
    refKind: "call",
    line: findLineContaining(source, "return SelectValue"),
  });
  assert(floatOverload && intNearbyOverload, "both numeric overloads should be present");
  assert(call?.resolvedSymbolId === floatOverload.symbolId, "half actual args should prefer float overload over nearby int overload");
  assert(call?.resolvedOverloadKey === floatOverload.signatureHash, "numeric-promotion call ref should mirror the chosen float overload hash");
}

function testCallOverloadWinnerPrefersScalarToVectorBroadcast(): void {
  const source = createSource([
    "float3 SelectBroadcast(float3 value) {",
    "    return value;",
    "}",
    "float3 SelectBroadcast(int3 value) {",
    "    return value;",
    "}",
    "float3 Example(half probe) {",
    "    return SelectBroadcast(probe);",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/OverloadScalarBroadcast.hlsl",
    source,
  });

  const floatBroadcastOverload = findSymbol({ result, kind: "function", name: "SelectBroadcast", line: 1 });
  const intNearbyOverload = findSymbol({ result, kind: "function", name: "SelectBroadcast", line: 4 });
  const call = findReference({
    result,
    name: "SelectBroadcast",
    refKind: "call",
    line: findLineContaining(source, "return SelectBroadcast"),
  });
  assert(floatBroadcastOverload && intNearbyOverload, "both broadcast overloads should be present");
  assert(call?.resolvedSymbolId === floatBroadcastOverload.symbolId, "scalar half actual args should prefer float3 broadcast over nearby int3 overload");
  assert(call?.resolvedOverloadKey === floatBroadcastOverload.signatureHash, "broadcast call ref should mirror the chosen float3 overload hash");
}

function testSharedCallableSignatureInfoSupportsDefaultArityRange(): void {
  const info = parseCallableSignatureInfo("float3 F(float3 n, bool doNormalize = true)");
  assert(info.minRequiredArgCount === 1, "defaulted trailing parameters should lower the minimum required argument count");
  assert(info.maxAcceptedArgCount === 2, "non-variadic defaulted signatures should keep the declared maximum argument count");
  assert(info.defaultedTrailingCount === 1, "defaulted trailing parameters should be counted explicitly");
  assert(info.minRequiredArgCount !== null && info.maxAcceptedArgCount !== null && 1 >= info.minRequiredArgCount && 1 <= info.maxAcceptedArgCount, "one argument should be accepted for the defaulted signature");
  assert(info.minRequiredArgCount !== null && info.maxAcceptedArgCount !== null && 2 >= info.minRequiredArgCount && 2 <= info.maxAcceptedArgCount, "two arguments should be accepted for the defaulted signature");
  assert(info.minRequiredArgCount !== null && 0 < info.minRequiredArgCount, "zero arguments should stay invalid when the first parameter is still required");
  assert(info.maxAcceptedArgCount !== null && 3 > info.maxAcceptedArgCount, "extra arguments beyond the declared maximum should stay invalid");
}

function testSharedCallableRankingTreatsDefaultConsumptionAsLateTieBreak(): void {
  const fileId = "Tests/CallableDefaultRanking.hlsl";
  const exact = {
    symbolId: "sym:SelectExact",
    fileId,
    kind: "function",
    name: "SelectValue",
    signature: "float3 SelectValue(float3 value)",
    range: { start: { line: 1, col: 1 }, end: { line: 1, col: 2 } },
    sourceKind: "generated",
  };
  const defaulted = {
    symbolId: "sym:SelectDefaulted",
    fileId,
    kind: "function",
    name: "SelectValue",
    signature: "float3 SelectValue(float3 value, bool doNormalize = true)",
    range: { start: { line: 10, col: 1 }, end: { line: 10, col: 2 } },
    sourceKind: "generated",
  };
  const exactWinner = selectBestCallableCandidate([defaulted, exact], {
    currentFileId: fileId,
    currentLine: 20,
    argCount: 1,
    argTypes: ["float3"],
  });
  assert(exactWinner?.symbolId === exact.symbolId, "exact-arity overload should win when supplied-argument evidence is otherwise tied");

  const wrongExact = {
    symbolId: "sym:PromoteExactWrong",
    fileId,
    kind: "function",
    name: "PromoteValue",
    signature: "float3 PromoteValue(int3 value)",
    range: { start: { line: 30, col: 1 }, end: { line: 30, col: 2 } },
    sourceKind: "generated",
  };
  const betterDefault = {
    symbolId: "sym:PromoteDefaultBetter",
    fileId,
    kind: "function",
    name: "PromoteValue",
    signature: "float3 PromoteValue(float3 value, bool doNormalize = true)",
    range: { start: { line: 40, col: 1 }, end: { line: 40, col: 2 } },
    sourceKind: "generated",
  };
  const defaultWinner = selectBestCallableCandidate([wrongExact, betterDefault], {
    currentFileId: fileId,
    currentLine: 50,
    argCount: 1,
    argTypes: ["half3"],
  });
  assert(defaultWinner?.symbolId === betterDefault.symbolId, "better type evidence should beat exact arity when a defaulted overload is the stronger semantic match");
}

function testCallOverloadWinnerSupportsDefaultParameterArityRange(): void {
  const source = createSource([
    "float3 TransformObjectToWorldNormal(float3 normalOS, bool doNormalize = true) {",
    "    return normalOS;",
    "}",
    "float3 Example(float3 normalOS) {",
    "    return TransformObjectToWorldNormal(normalOS);",
    "}",
  ]);
  const result = parseHlslWithFallback({
    fileId: "Tests/DefaultParameterCallsite.hlsl",
    source,
  });

  const overload = findSymbol({ result, kind: "function", name: "TransformObjectToWorldNormal", line: 1 });
  const call = findReference({
    result,
    name: "TransformObjectToWorldNormal",
    refKind: "call",
    line: findLineContaining(source, "return TransformObjectToWorldNormal"),
  });
  assert(overload?.signature?.includes("bool doNormalize = true"), "function signature should preserve the default initializer text");
  assert(call?.resolvedSymbolId === overload?.symbolId, "one-argument call should still resolve to the defaulted overload");
  assert(call?.resolvedOverloadKey === overload?.signatureHash, "default-parameter call should keep the resolved overload key");
}

function testBraceImbalanceDiagnostic(): void {
  const result = parseHlslWithFallback({
    fileId: "Tests/BraceImbalance.hlsl",
    source: createSource([
      "{",
      "float value = 0;",
    ]),
  });
  const diagnostic = result.diagnostics.find((item) => item.code === "BRACE_UNBALANCED") || null;
  assert(diagnostic, "brace imbalance should emit BRACE_UNBALANCED");
}

function main(): void {
  testSharedCallableSignatureInfoSupportsDefaultArityRange();
  testSharedCallableRankingTreatsDefaultConsumptionAsLateTieBreak();
  testMultilineFunctionSignatureAndParameters();
  testQualifierHeavyDeclarationsAndUsages();
  testStructTypedefCbufferAndMacroFieldExpansion();
  testMacroCallsMirrorMacroSignatureHash();
  testConstructorLikeCallsDoNotResolveToVariables();
  testCallOverloadWinnerPrefersUserTypeEvidence();
  testCallOverloadWinnerPrefersNumericPromotion();
  testCallOverloadWinnerPrefersScalarToVectorBroadcast();
  testCallOverloadWinnerSupportsDefaultParameterArityRange();
  testBraceImbalanceDiagnostic();
  process.stdout.write("[check-hlsl-parser] ok scenarios=12\n");
}

main();
