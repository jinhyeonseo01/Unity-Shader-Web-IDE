import { test } from "node:test";
import assert from "node:assert/strict";
import { SourceFile } from "../../src/analysis-core/text/source-file";
import { scanShaderStructure } from "../../src/analysis-core/shaderlab/shaderlab-structure";
import { passListLabel, shaderStructureOutline } from "../../src/analysis-core/shaderlab/shaderlab-outline";

test("structure: `Pass` inside a Stencil block is the stencil operation, not a pass", () => {
  const text = [
    'Shader "Check/Stencil"',
    "{",
    "    SubShader",
    "    {",
    "        Pass",
    "        {",
    '            Name "First"',
    "            Stencil {",
    "                Ref 1",
    "                Comp Equal",
    "                Pass Keep",
    "            }",
    '            Tags { "LightMode" = "UniversalForward" }',
    "            Stencil { Ref 2 Comp Always Pass Replace }",
    "            HLSLPROGRAM",
    "            ENDHLSL",
    "        }",
    "        Pass",
    "        {",
    '            Name "Second"',
    "        }",
    "    }",
    "}",
  ].join("\n");
  const structure = scanShaderStructure(new SourceFile("check.shader", text));
  const passes = structure.subShaders[0].passes;
  assert.deepEqual(passes.map((p) => [p.line, p.name]), [[5, "First"], [18, "Second"]]);
  assert.equal(passes[0].program?.startLine, 16);
});

test("structure: a pass's LightMode tag, outline names and list labels", () => {
  const text = [
    'Shader "Check/Passes"',
    "{",
    "    SubShader",
    "    {",
    '        Tags { "RenderPipeline" = "UniversalPipeline" }',
    "        Pass",
    "        {",
    '            Name "ForwardLit"',
    "            Tags",
    "            {",
    '                "LightMode" = "UniversalForward"',
    "            }",
    "        }",
    "        Pass",
    "        {",
    '            Name "ShadowCaster"',
    '            Tags { "LightMode" = "ShadowCaster" }',
    "        }",
    "        Pass",
    "        {",
    '            Name "ForwardLit"',
    "        }",
    "        Pass { }",
    "    }",
    "}",
  ].join("\n");
  const file = new SourceFile("Check.shader", text);
  const structure = scanShaderStructure(file);
  assert.deepEqual(structure.subShaders[0].passes.map((p) => p.lightMode), ["UniversalForward", "ShadowCaster", null, null]);
  const passes = shaderStructureOutline(file, structure).filter((r) => r.kind === "pass");
  assert.deepEqual(passes.map((r) => r.name), ["ForwardLit", "ShadowCaster", "ForwardLit #2", "Pass 3"]);
  assert.deepEqual(
    passes.map((r) => passListLabel({ name: r.name, lightMode: r.lightMode, subShader: 0 }, 1)),
    ["ForwardLit (UniversalForward)", "ShadowCaster", "ForwardLit #2", "Pass 3"],
  );
  assert.equal(passListLabel({ name: "GBuffer", lightMode: "UniversalGBuffer", subShader: 1 }, 2), "SubShader 1 · GBuffer (UniversalGBuffer)");
});
