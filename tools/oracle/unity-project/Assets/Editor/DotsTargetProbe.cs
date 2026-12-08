// R11 step 6 follow-up: what shader target does DOTS_INSTANCING_ON give?
// URP's DOTS.hlsl asks for `#pragma target 3.5 DOTS_INSTANCING_ON` on
// Android / WebGL / UWP and 4.5 elsewhere; the environment oracle showed the
// 4.5 branch on Android. Each pass below isolates one part of that pattern.
//
//   Unity.exe -batchmode -nographics -projectPath tools/oracle/unity-project
//             -executeMethod DotsTargetProbe.Run -quit -logFile <log>
//
// Output: OracleOutput/dots-target-probe.json (platform, pass, keywords -> values)

using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using UnityEditor;
using UnityEditor.Rendering;
using UnityEngine;

public static class DotsTargetProbe
{
    const string Dir = "Assets/DotsTargetProbeGenerated";

    static readonly (string name, string[] body)[] Passes =
    {
        ("Declared", new[] { "#pragma multi_compile _ DOTS_INSTANCING_ON" }),
        ("Target35If", new[] { "#pragma multi_compile _ DOTS_INSTANCING_ON", "#pragma target 3.5 DOTS_INSTANCING_ON" }),
        ("Target45If", new[] { "#pragma multi_compile _ DOTS_INSTANCING_ON", "#pragma target 4.5 DOTS_INSTANCING_ON" }),
        ("UrpPattern", new[] {
            "#pragma multi_compile _ DOTS_INSTANCING_ON",
            "#if UNITY_PLATFORM_ANDROID || (UNITY_PLATFORM_WEBGL && !SHADER_API_WEBGPU) || UNITY_PLATFORM_UWP",
            "    #pragma target 3.5 DOTS_INSTANCING_ON",
            "#else",
            "    #pragma target 4.5 DOTS_INSTANCING_ON",
            "#endif" }),
        ("Instancing35", new[] { "#pragma multi_compile_instancing", "#pragma target 3.5 INSTANCING_ON" }),
        // Which defines can a pragma's #if see?
        ("KwIfAndroid", new[] { "#if defined(UNITY_PLATFORM_ANDROID)", "#pragma multi_compile _ KW_ANDROID", "#endif" }),
        ("KwIfMobile", new[] { "#if defined(SHADER_API_MOBILE)", "#pragma multi_compile _ KW_MOBILE", "#endif" }),
        ("KwIfVulkan", new[] { "#if defined(SHADER_API_VULKAN)", "#pragma multi_compile _ KW_VULKAN", "#endif" }),
        ("TargetIfMobile", new[] { "#pragma multi_compile _ DOTS_INSTANCING_ON", "#if SHADER_API_MOBILE", "#pragma target 3.5 DOTS_INSTANCING_ON", "#else", "#pragma target 4.5 DOTS_INSTANCING_ON", "#endif" }),
        ("TargetIfDefinedAndroid", new[] { "#pragma multi_compile _ DOTS_INSTANCING_ON", "#if defined(UNITY_PLATFORM_ANDROID)", "#pragma target 3.5 DOTS_INSTANCING_ON", "#else", "#pragma target 4.5 DOTS_INSTANCING_ON", "#endif" }),
    };

    static readonly string[] Names = { "SHADER_TARGET", "UNITY_PLATFORM_ANDROID", "UNITY_PLATFORM_WEBGL", "UNITY_PLATFORM_UWP", "DOTS_INSTANCING_ON", "UNITY_SUPPORT_INSTANCING",
        "KW_ANDROID_KEYWORD_DECLARED", "KW_MOBILE_KEYWORD_DECLARED", "KW_VULKAN_KEYWORD_DECLARED" };

    public static void Run()
    {
        Directory.CreateDirectory(Dir);
        var names = new StringBuilder();
        foreach (var n in Names) names.Append($"#ifdef {n}\n__PROBE__ \"{n}\" = [{n}]\n#endif\n");
        File.WriteAllText(Path.Combine(Dir, "DotsProbeNames.hlsl"), names.ToString(), new UTF8Encoding(false));
        var sh = new StringBuilder("Shader \"Hidden/DotsTargetProbe\"\n{\n    SubShader\n    {\n");
        foreach (var pass in Passes)
        {
            sh.Append($"        Pass\n        {{\n            Name \"{pass.name}\"\n            HLSLPROGRAM\n            #pragma vertex vert\n            #pragma fragment frag\n");
            foreach (var line in pass.body) sh.Append($"            {line}\n");
            sh.Append("            #include \"DotsProbeNames.hlsl\"\n            float4 vert(float4 p : POSITION) : SV_POSITION { return p; }\n            half4 frag() : SV_Target { return 0; }\n            ENDHLSL\n        }\n");
        }
        sh.Append("    }\n}\n");
        var shaderPath = Dir + "/DotsTargetProbe.shader";
        File.WriteAllText(shaderPath, sh.ToString(), new UTF8Encoding(false));
        AssetDatabase.ImportAsset(Dir + "/DotsProbeNames.hlsl", ImportAssetOptions.ForceUpdate);
        AssetDatabase.ImportAsset(shaderPath, ImportAssetOptions.ForceUpdate);
        var shader = AssetDatabase.LoadAssetAtPath<Shader>(shaderPath);
        var sub = ShaderUtil.GetShaderData(shader).GetSubshader(0);

        DefineProbe.ApplySettingDefaults();
        var rows = new List<string>();
        var marker = new Regex("__PROBE__ \"(\\w+)\" = \\[([^\\]]*)\\]");
        foreach (var id in new[] { "d3d11", "vulkan-windows", "vulkan-android", "gles3-android", "metal-ios", "d3d11-uwp", "webgpu-web", "gles3-web" })
        {
            var platform = DefineProbe.Platforms.First(p => p.id == id);
            if (!Enum.TryParse(platform.platform, out ShaderCompilerPlatform compiler) || !Enum.TryParse(platform.target, out BuildTarget target)) continue;
            var restore = DefineProbe.UseGraphicsApi(target, platform.api);
            try
            {
                for (int pi = 0; pi < sub.PassCount; pi++)
                foreach (var keywords in new[] { new string[0], new[] { "DOTS_INSTANCING_ON" } })
                {
                    var result = sub.GetPass(pi).PreprocessVariant(ShaderType.Vertex, keywords, compiler, target, false);
                    var values = marker.Matches(result.PreprocessedCode ?? "").Cast<Match>().Select(m => $"\"{m.Groups[1].Value}\": \"{m.Groups[2].Value.Trim()}\"");
                    rows.Add($"  {{\"platform\": \"{id}\", \"pass\": \"{sub.GetPass(pi).Name}\", \"keywords\": \"{string.Join(" ", keywords)}\", \"success\": {(result.Success ? "true" : "false")}, \"values\": {{{string.Join(", ", values)}}}}}");
                }
            }
            finally { restore(); }
        }
        var outPath = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "OracleOutput", "dots-target-probe.json"));
        File.WriteAllText(outPath, "[\n" + string.Join(",\n", rows) + "\n]\n", new UTF8Encoding(false));
        AssetDatabase.DeleteAsset(Dir);
        Debug.Log($"[DotsTargetProbe] {rows.Count} rows -> {outPath}");
    }
}
