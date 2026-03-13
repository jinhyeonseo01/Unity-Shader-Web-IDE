import {
  createInitialVirtualWorkspaceState,
  createVirtualFile,
} from "../../src/scripts/shader-viewer-v2/state/virtual-workspace-state";
import { buildWorkspaceFileTemplate } from "../../src/scripts/shader-viewer-v2/workspace/file-templates";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function expectOk<T extends { ok: true }>(value: T | { ok: false; reason: string }, message: string): T {
  const detail = value.ok ? "" : `: ${value.reason}`;
  assert(value.ok, `${message}${detail}`);
  return value;
}

function assertIncludesAll(source: string, needles: string[], label: string): void {
  for (const needle of needles) {
    assert(source.includes(needle), `${label}: missing ${needle}`);
  }
}

async function main() {
  const workspace = createInitialVirtualWorkspaceState("workspace-file-template-fixture");

  const first = expectOk(
    createVirtualFile(workspace, workspace.rootPath, "Starter.hlsl", ""),
    "first workspace file create should succeed",
  );
  const second = expectOk(
    createVirtualFile(workspace, workspace.rootPath, "Starter.hlsl", ""),
    "duplicate workspace file create should auto-suffix",
  );
  const third = expectOk(
    createVirtualFile(workspace, workspace.rootPath, "Starter.hlsl", ""),
    "third workspace file create should keep incrementing suffixes",
  );
  const shaderPeer = expectOk(
    createVirtualFile(workspace, workspace.rootPath, "Starter.shader", ""),
    "same stem with different extension should still be allowed",
  );

  assert(first.file.path === "Assets/Starter.hlsl", "first duplicate candidate should keep the original path");
  assert(second.file.path === "Assets/Starter_1.hlsl", "second duplicate candidate should use _1 suffix");
  assert(third.file.path === "Assets/Starter_2.hlsl", "third duplicate candidate should use _2 suffix");
  assert(shaderPeer.file.path === "Assets/Starter.shader", "same stem with a different extension should stay distinct");

  const shaderTemplate = buildWorkspaceFileTemplate("Starter.shader");
  assertIncludesAll(
    shaderTemplate,
    [
      '"LightMode" = "UniversalForwardOnly"',
      '"LightMode" = "DepthNormalsOnly"',
      "#pragma multi_compile _ _CLUSTER_LIGHT_LOOP",
      "UniversalFragmentBlinnPhong(inputData, surfaceData)",
      "GetShadowCoord(positionInputs)",
      "VertexLighting(positionInputs.positionWS, normalInputs.normalWS)",
      "ShadowCasterPass.hlsl",
      "DepthOnlyPass.hlsl",
      "DepthNormalsPass.hlsl",
      "UniversalMetaPass.hlsl",
      "#pragma fragment StarterMetaFragment",
      "half4 StarterMetaFragment(Varyings input) : SV_Target",
    ],
    "Unity 6 / URP 17.3 shader template should keep the expected forward-only starter contract",
  );
  assert(
    !shaderTemplate.includes("_FORWARD_PLUS"),
    "Unity 6 / URP 17.3 shader template should not use the deprecated _FORWARD_PLUS keyword",
  );

  const hlslTemplate = buildWorkspaceFileTemplate("Starter.hlsl");
  assertIncludesAll(
    hlslTemplate,
    [
      "ShaderLibrary/Core.hlsl",
      "ShaderLibrary/Lighting.hlsl",
      "GetMainLight(TransformWorldToShadowCoord(surface.positionWS))",
      "SampleSH(normalWS)",
    ],
    "Unity 6 / URP 17.3 HLSL template should use current URP lighting helpers",
  );

  process.stdout.write("[check-workspace-file-templates] ok scenarios=3\n");
}

void main();
