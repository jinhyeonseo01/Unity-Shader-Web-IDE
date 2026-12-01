// Second probe (plan §9 R11 step 0, follow-up): what PreprocessVariant cannot show.
//
// 1. BuiltinShaderDefine sets for build targets whose player module is not
//    installed (consoles, tvOS, visionOS, UWP, Embedded Linux, QNX ...).
//    ShaderUtil.GetShaderPlatformKeywordsForBuildTarget answers without the module.
// 2. Defined names read back from compiled programs, for programs
//    PreprocessVariant does not return (WebGPU; GLES3 / GLCore fragment).
//    Each probed name owns one bit of a constant the program writes out:
//      value = 2^23 + (slot + 64 * isVertex) * 2^16 + mask (16 names per slot)
//    Every value stays an exact float below 2^24, the compiler folds it into a
//    literal, and summarize-define-probe.mjs finds it in the output (text
//    literal, or a float32 in a binary blob) whatever order the outputs come in.
//    The measured platforms are compiled too, so the decoding is checked
//    against PreprocessVariant.
//
// Run (batch mode, after DefineProbe.Run wrote OracleOutput/define-probe.json):
//   Unity.exe -batchmode -nographics -projectPath tools/oracle/unity-project
//             -executeMethod DefineProbe.RunExtra -quit -logFile <log>
//
// Output: OracleOutput/define-probe-extra.json, OracleOutput/define-compile-raw/*.bin

using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using UnityEditor;
using UnityEditor.Rendering;
using UnityEngine;
using UnityEngine.Rendering;

public static partial class DefineProbe
{
    const string CompileShaderName = "Hidden/DefineCompileProbe";
    const int NamesPerSlot = 16;
    const int SlotsPerSlice = 16;
    const int MaxSlots = 64;

    // Build targets asked only for their BuiltinShaderDefine set (id, compiler platform, build target).
    static readonly (string id, string platform, string target)[] KeywordOnlyTargets =
    {
        ("ps4", "PS4", "PS4"),
        ("ps5", "PS5", "PS5"),
        ("switch", "Switch", "Switch"),
        ("switch2", "Switch2", "Switch2"),
        ("gamecore-xboxone", "GameCoreXboxOne", "GameCoreXboxOne"),
        ("gamecore-xboxseries", "GameCoreXboxSeries", "GameCoreXboxSeries"),
        ("metal-tvos", "Metal", "tvOS"),
        ("metal-visionos", "Metal", "VisionOS"),
        ("d3d11-uwp", "D3D", "WSAPlayer"),
        ("d3d12-uwp", "D3D12", "WSAPlayer"),
        ("vulkan-embedded-linux", "Vulkan", "EmbeddedLinux"),
        ("gles3-embedded-linux", "GLES3x", "EmbeddedLinux"),
        ("vulkan-qnx", "Vulkan", "QNX"),
        ("gles3-qnx", "GLES3x", "QNX"),
        ("webgpu-web", "WebGPU", "WebGL"),
    };

    static readonly string[] CompileExtraNames =
    {
        "UNITY_PLATFORM_EMBEDDED_LINUX", "UNITY_PLATFORM_GAMECORE_XBOXONE", "UNITY_PLATFORM_GAMECORE_XBOXSERIES",
        "UNITY_PLATFORM_META_QUEST", "UNITY_PLATFORM_PS4", "UNITY_PLATFORM_PS5", "UNITY_PLATFORM_QNX",
        "UNITY_PLATFORM_SWITCH", "UNITY_PLATFORM_SWITCH2", "UNITY_PLATFORM_TVOS", "UNITY_PLATFORM_UWP",
        "UNITY_PLATFORM_VISIONOS", "UNITY_PLATFORM_XBOXONE", "UNITY_PLATFORM_WEBGL", "UNITY_PLATFORM_WINDOWS",
        "UNITY_PLATFORM_LINUX", "UNITY_PLATFORM_OSX", "UNITY_PLATFORM_IOS", "UNITY_PLATFORM_ANDROID",
        "SHADER_API_DX11", "SHADER_API_DX12", "SHADER_API_D3D11_9X", "SHADER_TARGET_GLSL", "SHADER_API_N3DS",
    };

    public static void RunExtra()
    {
        var outRoot = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "OracleOutput"));
        var json = new StringBuilder();
        json.Append("{\n");
        json.Append($"  \"unityVersion\": {Q(Application.unityVersion)},\n");
        json.Append($"  \"exportedAt\": {Q(DateTime.UtcNow.ToString("o"))},\n");

        // Same settings as DefineProbe.Run's baseline.
        ApplySettingDefaults();

        // 1. BuiltinShaderDefine sets, measured targets included for comparison.
        var targets = Platforms.Select(p => (p.id, p.platform, p.target)).Concat(KeywordOnlyTargets)
            .GroupBy(t => t.id).Select(g => g.First()).ToArray();
        json.Append("  \"platformKeywords\": {\n");
        json.Append(string.Join(",\n", PlatformKeywordRowsFor(targets)));
        json.Append("\n  },\n");

        // 2. Compiled programs.
        var names = CompileProbeNames(outRoot);
        int slots = (names.Count + NamesPerSlot - 1) / NamesPerSlot;
        if (slots > MaxSlots) throw new Exception($"too many names for the compile probe: {names.Count}");
        int slices = (slots + SlotsPerSlice - 1) / SlotsPerSlice;
        var shader = WriteCompileProbeShader(names, slices);
        json.Append($"  \"compileNames\": [{string.Join(", ", names.Select(Q))}],\n");
        json.Append($"  \"namesPerSlot\": {NamesPerSlot},\n  \"slotsPerSlice\": {SlotsPerSlice},\n");

        var rawDir = Path.Combine(outRoot, "define-compile-raw");
        if (Directory.Exists(rawDir)) Directory.Delete(rawDir, true);
        Directory.CreateDirectory(rawDir);
        var data = ShaderUtil.GetShaderData(shader);
        var sub = data.GetSubshader(0);
        var rows = new List<string>();
        foreach (var platform in Platforms.Where(p => p.api != "" && p.id != "gamecore-xboxseries"))
        {
            if (!Enum.TryParse(platform.platform, out ShaderCompilerPlatform cp) || !Enum.TryParse(platform.target, out BuildTarget bt)) continue;
            var restoreApi = UseGraphicsApi(bt, platform.api);
            try
            {
                for (int pi = 0; pi < sub.PassCount; pi++)
                {
                    var pass = sub.GetPass(pi);
                    foreach (var stage in Stages.Where(s => s.type == ShaderType.Vertex || s.type == ShaderType.Fragment))
                    {
                        string row;
                        try
                        {
                            var result = pass.CompileVariant(stage.type, new string[0], cp, bt, false);
                            var bytes = result.ShaderData ?? new byte[0];
                            var file = $"{platform.id}.{pass.Name}.{stage.id}.bin";
                            File.WriteAllBytes(Path.Combine(rawDir, file), bytes);
                            var messages = string.Join("\n", (result.Messages ?? new ShaderMessage[0]).Select(m => $"{m.severity}: {m.message}"));
                            row = $"    {{\"platform\": {Q(platform.id)}, \"pass\": {Q(pass.Name)}, \"stage\": {Q(stage.id)}, \"success\": {(result.Success ? "true" : "false")}, \"bytes\": {bytes.Length}, \"file\": {Q(file)}, \"messages\": {Q(messages)}}}";
                        }
                        catch (Exception e)
                        {
                            row = $"    {{\"platform\": {Q(platform.id)}, \"pass\": {Q(pass.Name)}, \"stage\": {Q(stage.id)}, \"error\": {Q(e.GetType().Name + ": " + e.Message)}}}";
                        }
                        rows.Add(row);
                    }
                }
            }
            finally { restoreApi(); }
        }
        json.Append("  \"compile\": [\n");
        json.Append(string.Join(",\n", rows));
        json.Append("\n  ]\n}\n");
        File.WriteAllText(Path.Combine(outRoot, "define-probe-extra.json"), json.ToString(), new UTF8Encoding(false));
        Debug.Log($"[DefineProbe] extra: {names.Count} names, {rows.Count} compiled programs -> define-probe-extra.json");
    }

    // Every name a measured program defined, plus the names the sources test for
    // platforms that could not be measured.
    static List<string> CompileProbeNames(string outRoot)
    {
        var names = new SortedSet<string>(StringComparer.Ordinal);
        var probePath = Path.Combine(outRoot, "define-probe.json");
        if (!File.Exists(probePath)) throw new Exception("run DefineProbe.Run first (define-probe.json missing)");
        foreach (Match m in Regex.Matches(File.ReadAllText(probePath), "\"([A-Z][A-Z0-9_]*)\":\\s*\"")) names.Add(m.Groups[1].Value);
        foreach (var n in ExtraNames) names.Add(n);
        foreach (var n in CompileExtraNames) names.Add(n);
        foreach (var n in Enum.GetNames(typeof(BuiltinShaderDefine))) names.Add(n);
        return names.ToList();
    }

    static Shader WriteCompileProbeShader(List<string> names, int slices)
    {
        Directory.CreateDirectory(GeneratedDir);
        var axes = "xyzw";
        for (int slice = 0; slice < slices; slice++)
        {
            var hlsl = new StringBuilder();
            hlsl.Append("// Generated by DefineProbeExtra.cs\n");
            hlsl.Append("void ProbeMasks(float isVertex, out float4 m0, out float4 m1, out float4 m2, out float4 m3)\n{\n");
            for (int c = 0; c < SlotsPerSlice; c++)
            {
                int slot = slice * SlotsPerSlice + c;
                hlsl.Append($"    m{c / 4}.{axes[c % 4]} = 8388608.0 + ({slot}.0 + 64.0 * isVertex) * 65536.0;\n");
            }
            for (int j = 0; j < SlotsPerSlice * NamesPerSlot; j++)
            {
                int index = slice * SlotsPerSlice * NamesPerSlot + j;
                if (index >= names.Count) break;
                int c = j / NamesPerSlot;
                hlsl.Append($"#ifdef {names[index]}\n    m{c / 4}.{axes[c % 4]} += {1 << (j % NamesPerSlot)}.0;\n#endif\n");
            }
            hlsl.Append("}\n");
            File.WriteAllText(Path.Combine(GeneratedDir, $"DefineCompileProbe{slice}.hlsl"), hlsl.ToString(), new UTF8Encoding(false));
            AssetDatabase.ImportAsset($"{GeneratedDir}/DefineCompileProbe{slice}.hlsl", ImportAssetOptions.ForceUpdate);
        }

        var sh = new StringBuilder();
        sh.Append($"Shader \"{CompileShaderName}\"\n{{\n    SubShader\n    {{\n");
        foreach (var (target, pragma) in new[] { ("T25", ""), ("T35", "#pragma target 3.5"), ("T45", "#pragma target 4.5") })
        {
            for (int slice = 0; slice < slices; slice++)
            {
                sh.Append($"        Pass\n        {{\n            Name \"{target}_S{slice}\"\n            HLSLPROGRAM\n");
                sh.Append("            #pragma vertex vert\n            #pragma fragment frag\n");
                if (pragma != "") sh.Append($"            {pragma}\n");
                sh.Append($"            #include \"DefineCompileProbe{slice}.hlsl\"\n");
                sh.Append("            float4 vert(float4 p : POSITION, out float4 m0 : TEXCOORD0, out float4 m1 : TEXCOORD1, out float4 m2 : TEXCOORD2, out float4 m3 : TEXCOORD3) : SV_POSITION { ProbeMasks(1.0, m0, m1, m2, m3); return p; }\n");
                sh.Append("            struct ProbeOut { float4 m0 : SV_Target0; float4 m1 : SV_Target1; float4 m2 : SV_Target2; float4 m3 : SV_Target3; };\n");
                sh.Append("            ProbeOut frag() { ProbeOut o; ProbeMasks(0.0, o.m0, o.m1, o.m2, o.m3); return o; }\n");
                sh.Append("            ENDHLSL\n        }\n");
            }
        }
        sh.Append("    }\n}\n");
        var shaderPath = $"{GeneratedDir}/DefineCompileProbe.shader";
        File.WriteAllText(shaderPath, sh.ToString(), new UTF8Encoding(false));
        AssetDatabase.ImportAsset(shaderPath, ImportAssetOptions.ForceUpdate);
        var shader = AssetDatabase.LoadAssetAtPath<Shader>(shaderPath);
        if (shader == null) throw new Exception("compile probe shader failed to import");
        return shader;
    }

    static IEnumerable<string> PlatformKeywordRowsFor((string id, string platform, string target)[] targets)
    {
        var rows = new List<string>();
        var method = typeof(ShaderUtil).GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
            .Where(m => m.Name == "GetShaderPlatformKeywordsForBuildTarget").OrderByDescending(m => m.GetParameters().Length).FirstOrDefault();
        if (method == null) return new[] { "    \"_note\": [\"ShaderUtil.GetShaderPlatformKeywordsForBuildTarget not found\"]" };
        foreach (var t in targets)
        {
            if (!Enum.TryParse(t.platform, out ShaderCompilerPlatform cp) || !Enum.TryParse(t.target, out BuildTarget bt))
            {
                rows.Add($"    {Q(t.id)}: [{Q("!error: unknown enum " + t.platform + " / " + t.target)}]");
                continue;
            }
            try
            {
                var args = method.GetParameters().Length == 3 ? new object[] { cp, bt, GraphicsTier.Tier1 } : new object[] { cp, bt };
                var result = method.Invoke(null, args) as System.Collections.IEnumerable;
                var list = result == null ? new List<string>() : result.Cast<object>().Select(o => o.ToString()).ToList();
                rows.Add($"    {Q(t.id)}: [{string.Join(", ", list.Select(Q))}]");
            }
            catch (Exception e)
            {
                rows.Add($"    {Q(t.id)}: [{Q("!error: " + (e.InnerException ?? e).Message)}]");
            }
        }
        return rows;
    }
}
