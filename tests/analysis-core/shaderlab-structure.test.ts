import { test } from "node:test";
import assert from "node:assert/strict";
import { SourceFile } from "../../src/analysis-core/text/source-file";
import { scanShaderStructure } from "../../src/analysis-core/shaderlab/shaderlab-structure";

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
