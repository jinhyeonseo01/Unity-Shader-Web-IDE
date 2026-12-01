// Measures the macros Unity defines in front of a shader program: per compile
// platform, stage, shader target, pragma and player setting. Plan §9 R11 step 0.
//
// Run (batch mode), after `node tools/oracle/scan-injected-defines.mjs` wrote
// OracleOutput/probe-names.txt (every name the package sources test):
//   Unity.exe -batchmode -nographics -projectPath tools/oracle/unity-project
//             -executeMethod DefineProbe.Run -quit -logFile <log>
//
// How: a generated shader (Assets/DefineProbeGenerated, ignored by git) has one
// pass per situation. Each pass includes no library file, only a list of
//   #ifdef NAME
//   __PROBE__ "NAME" = [NAME]
//   #endif
// so the preprocessed output names exactly the macros Unity injected and their
// values (the name sits in a string literal so it is not expanded itself). Keyword shortcuts (multi_compile_fog ...) are read back with
// ShaderUtil.GetPassKeywords.
//
// Output: OracleOutput/define-probe.json

using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Text;
using System.Text.RegularExpressions;
using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Rendering;
using UnityEngine;
using UnityEngine.Rendering;

public static partial class DefineProbe
{
    const string GeneratedDir = "Assets/DefineProbeGenerated";
    const string ShaderName = "Hidden/DefineProbe";

    // Names probed besides the ones the sources test.
    static readonly string[] ExtraNames =
    {
        "SHADER_API_D3D11", "SHADER_API_D3D12", "SHADER_API_DESKTOP", "SHADER_API_MOBILE",
        "SHADER_API_GLES", "SHADER_API_GLES3", "SHADER_API_GLES30", "SHADER_API_GLES31", "SHADER_API_GLES32",
        "SHADER_API_GLCORE", "SHADER_API_VULKAN", "SHADER_API_METAL", "SHADER_API_WEBGPU", "SHADER_API_WEBGL",
        "SHADER_API_PSSL", "SHADER_API_PS4", "SHADER_API_PS5", "SHADER_API_SWITCH", "SHADER_API_SWITCH2",
        "SHADER_API_XBOXONE", "SHADER_API_GAMECORE", "SHADER_API_GAMECORE_XBOXONE", "SHADER_API_GAMECORE_XBOXSERIES",
        "SHADER_TARGET", "SHADER_TARGET_SURFACE_ANALYSIS", "SHADER_REQUIRE_DERIVATIVES", "SHADER_REQUIRE_INTERPOLATORS10",
        "SHADER_STAGE_VERTEX", "SHADER_STAGE_FRAGMENT", "SHADER_STAGE_GEOMETRY", "SHADER_STAGE_HULL", "SHADER_STAGE_DOMAIN",
        "SHADER_STAGE_COMPUTE", "SHADER_STAGE_RAY_TRACING",
        "SHADER_AVAILABLE_INTERPOLATORS10", "SHADER_AVAILABLE_INTERPOLATORS15", "SHADER_AVAILABLE_INTERPOLATORS32",
        "SHADER_AVAILABLE_MRT4", "SHADER_AVAILABLE_MRT8", "SHADER_AVAILABLE_DERIVATIVES", "SHADER_AVAILABLE_SAMPLELOD",
        "SHADER_AVAILABLE_FRAGCOORD", "SHADER_AVAILABLE_2DARRAY", "SHADER_AVAILABLE_INSTANCING", "SHADER_AVAILABLE_GEOMETRY",
        "SHADER_AVAILABLE_COMPUTE", "SHADER_AVAILABLE_RANDOMWRITE", "SHADER_AVAILABLE_TESSHW", "SHADER_AVAILABLE_TESSELLATION",
        "SHADER_AVAILABLE_MSAATEX", "SHADER_AVAILABLE_SPARSETEX", "SHADER_AVAILABLE_FRAMEBUFFERFETCH", "SHADER_AVAILABLE_SETRTARRAYINDEXFROMANYSHADER",
        "SHADER_AVAILABLE_CUBEARRAY", "SHADER_AVAILABLE_INT", "SHADER_AVAILABLE_NATIVE16BIT", "SHADER_AVAILABLE_WAVEBASIC",
        "UNITY_VERSION", "UNITY_COMPILER_HLSL", "UNITY_COMPILER_HLSL2GLSL", "UNITY_COMPILER_CG", "UNITY_COMPILER_HLSLCC",
        "UNITY_COMPILER_DXC", "UNITY_COMPILER_FXC",
        "UNITY_REVERSED_Z", "UNITY_UV_STARTS_AT_TOP", "UNITY_NEAR_CLIP_VALUE", "UNITY_RAW_FAR_CLIP_VALUE",
        "UNITY_NO_LINEAR_COLORSPACE", "UNITY_ENABLE_CBUFFER", "UNITY_INSTANCING_ENABLED", "UNITY_PROCEDURAL_INSTANCING_ENABLED",
        "UNITY_STEREO_INSTANCING_ENABLED", "UNITY_STEREO_MULTIVIEW_ENABLED", "UNITY_SINGLE_PASS_STEREO",
        "UNITY_DEVICE_SUPPORTS_NATIVE_16BIT", "UNITY_DEVICE_SUPPORTS_WAVE_ANY", "UNITY_DEVICE_SUPPORTS_WAVE_8",
        "UNITY_DEVICE_SUPPORTS_WAVE_16", "UNITY_DEVICE_SUPPORTS_WAVE_32", "UNITY_DEVICE_SUPPORTS_WAVE_64", "UNITY_DEVICE_SUPPORTS_WAVE_128",
        "UNITY_PLATFORM_WINDOWS", "UNITY_PLATFORM_OSX", "UNITY_PLATFORM_LINUX", "UNITY_PLATFORM_IOS", "UNITY_PLATFORM_TVOS",
        "UNITY_PLATFORM_VISIONOS", "UNITY_PLATFORM_ANDROID", "UNITY_PLATFORM_WEBGL", "UNITY_PLATFORM_UWP", "UNITY_PLATFORM_META_QUEST",
        "UNITY_EDITOR", "UNITY_FRAMEBUFFER_FETCH_AVAILABLE", "UNITY_FRAMEBUFFER_FETCH_ENABLED",
        "INSTANCING_ON", "PROCEDURAL_INSTANCING_ON", "DOTS_INSTANCING_ON", "STEREO_INSTANCING_ON", "STEREO_MULTIVIEW_ON",
        "FOG_LINEAR", "FOG_EXP", "FOG_EXP2",
        "STEREO_CUBEMAP_RENDER_ON",
        // Keywords Unity may declare implicitly: is <KW>_KEYWORD_DECLARED set?
        "STEREO_INSTANCING_ON_KEYWORD_DECLARED", "STEREO_MULTIVIEW_ON_KEYWORD_DECLARED",
        "STEREO_CUBEMAP_RENDER_ON_KEYWORD_DECLARED", "UNITY_SINGLE_PASS_STEREO_KEYWORD_DECLARED",
        "INSTANCING_ON_KEYWORD_DECLARED", "PROCEDURAL_INSTANCING_ON_KEYWORD_DECLARED",
        "FOG_LINEAR_KEYWORD_DECLARED", "FOG_EXP_KEYWORD_DECLARED", "FOG_EXP2_KEYWORD_DECLARED",
    };

    // Implicit XR keywords (GetPassKeywords lists them on every pass): probed
    // enabled one at a time on the Default pass.
    static readonly string[] ImplicitKeywords = { "STEREO_INSTANCING_ON", "STEREO_MULTIVIEW_ON", "STEREO_CUBEMAP_RENDER_ON", "UNITY_SINGLE_PASS_STEREO" };

    // One pass per situation. Body lines go between HLSLPROGRAM and the probe include.
    static readonly (string name, string[] body)[] Passes =
    {
        ("Default", new[] { "#pragma vertex vert", "#pragma fragment frag" }),
        ("Target35", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma target 3.5" }),
        ("Target45", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma target 4.5" }),
        ("Tess", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma hull hs", "#pragma domain ds", "#pragma geometry gs", "#pragma target 5.0" }),
        ("UseDxc", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma use_dxc" }),
        ("EnableCbuffer", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma enable_cbuffer" }),
        ("RequireNative16Bit", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma require Native16Bit" }),
        ("RequireWave", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma require WaveBasic" }),
        ("Instancing", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing" }),
        ("InstOptAssumeUniformScaling", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options assumeuniformscaling" }),
        ("InstOptNoMatrices", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options nomatrices" }),
        ("InstOptNoLightProbe", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options nolightprobe" }),
        ("InstOptNoLightmap", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options nolightmap" }),
        ("InstOptLodFade", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options lodfade" }),
        ("InstOptRenderingLayer", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options renderinglayer" }),
        ("InstOptMaxCount", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options maxcount:50" }),
        ("InstOptProcedural", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_instancing", "#pragma instancing_options procedural:ProbeSetup" }),
        ("Fog", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_fog" }),
        ("FwdBase", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_fwdbase" }),
        ("FwdAdd", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_fwdadd" }),
        ("FwdAddFullShadows", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_fwdadd_fullshadows" }),
        ("ShadowCaster", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_shadowcaster" }),
        ("PrepassFinal", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_prepassfinal" }),
        ("LightPass", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_lightpass" }),
        ("Particles", new[] { "#pragma vertex vert", "#pragma fragment frag", "#pragma multi_compile_particles" }),
    };

    // Compile platform x build target x graphics API. Unity only compiles for a
    // graphics API in the target's API list, so the probe sets the list to that
    // one API while it measures (and restores it). Targets whose player module
    // is not installed return empty output; they are reported, not guessed.
    internal static readonly (string id, string platform, string target, string api)[] Platforms =
    {
        ("d3d11", "D3D", "StandaloneWindows64", "Direct3D11"),
        ("d3d12", "D3D12", "StandaloneWindows64", "Direct3D12"),
        ("vulkan-windows", "Vulkan", "StandaloneWindows64", "Vulkan"),
        ("glcore-windows", "OpenGLCore", "StandaloneWindows64", "OpenGLCore"),
        ("gles3-windows", "GLES3x", "StandaloneWindows64", "OpenGLES3"),
        ("vulkan-linux", "Vulkan", "StandaloneLinux64", "Vulkan"),
        ("glcore-linux", "OpenGLCore", "StandaloneLinux64", "OpenGLCore"),
        ("vulkan-android", "Vulkan", "Android", "Vulkan"),
        ("gles3-android", "GLES3x", "Android", "OpenGLES3"),
        ("metal-ios", "Metal", "iOS", "Metal"),
        ("metal-macos", "Metal", "StandaloneOSX", "Metal"),
        ("metal-tvos", "Metal", "tvOS", "Metal"),
        ("metal-visionos", "Metal", "VisionOS", "Metal"),
        ("d3d11-uwp", "D3D", "WSAPlayer", "Direct3D11"),
        ("d3d12-uwp", "D3D12", "WSAPlayer", "Direct3D12"),
        ("webgpu-web", "WebGPU", "WebGL", "WebGPU"),
        ("gles3-web", "GLES3x", "WebGL", "OpenGLES3"),
        ("ps5", "PS5", "PS5", ""),
        ("switch", "Switch", "Switch", ""),
        ("gamecore-xboxseries", "GameCoreXboxSeries", "GameCoreXboxSeries", "GameCoreXboxSeries"),
    };

    internal static Action UseGraphicsApi(BuildTarget target, string api)
    {
        if (string.IsNullOrEmpty(api) || !Enum.TryParse(api, out GraphicsDeviceType device)) return () => { };
        bool usedDefault = PlayerSettings.GetUseDefaultGraphicsAPIs(target);
        var saved = PlayerSettings.GetGraphicsAPIs(target);
        try
        {
            PlayerSettings.SetUseDefaultGraphicsAPIs(target, false);
            PlayerSettings.SetGraphicsAPIs(target, new[] { device });
        }
        catch (Exception e) { Debug.LogWarning($"[DefineProbe] graphics API {api} on {target}: {e.Message}"); }
        return () =>
        {
            try
            {
                PlayerSettings.SetGraphicsAPIs(target, saved);
                PlayerSettings.SetUseDefaultGraphicsAPIs(target, usedDefault);
            }
            catch { }
        };
    }

    static readonly (string id, ShaderType type)[] Stages =
    {
        ("vertex", ShaderType.Vertex),
        ("fragment", ShaderType.Fragment),
        ("geometry", ShaderType.Geometry),
        ("hull", ShaderType.Hull),
        ("domain", ShaderType.Domain),
    };

    static readonly Regex ProbeLine = new Regex(@"__PROBE__\s+""(\w+)""\s*=\s*\[(.*?)\]\s*$", RegexOptions.Multiline);

    public static void Run()
    {
        var outRoot = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "OracleOutput"));
        var namesPath = Path.Combine(outRoot, "probe-names.txt");
        var names = new SortedSet<string>(StringComparer.Ordinal);
        if (File.Exists(namesPath))
        {
            foreach (var line in File.ReadAllLines(namesPath))
            {
                if (Regex.IsMatch(line.Trim(), @"^[A-Za-z_]\w*$")) names.Add(line.Trim());
            }
        }
        else
        {
            Debug.LogWarning($"[DefineProbe] {namesPath} missing; probing the built-in list only");
        }
        foreach (var n in ExtraNames) names.Add(n);
        foreach (var n in Enum.GetNames(typeof(BuiltinShaderDefine))) names.Add(n);

        var shader = WriteProbeShader(names);
        var json = new StringBuilder();
        json.Append("{\n");
        json.Append($"  \"unityVersion\": {Q(Application.unityVersion)},\n");
        json.Append($"  \"exportedAt\": {Q(DateTime.UtcNow.ToString("o"))},\n");
        json.Append($"  \"probedNames\": {names.Count},\n");
        json.Append($"  \"builtinShaderDefines\": [{string.Join(", ", Enum.GetNames(typeof(BuiltinShaderDefine)).Select(Q))}],\n");
        json.Append($"  \"compilerPlatforms\": [{string.Join(", ", Enum.GetNames(typeof(ShaderCompilerPlatform)).Select(Q))}],\n");

        // Keywords each pass declares (shortcut expansion).
        json.Append("  \"passKeywords\": {\n");
        var data = ShaderUtil.GetShaderData(shader);
        var sub = data.GetSubshader(0);
        var keywordRows = new List<string>();
        for (int pi = 0; pi < sub.PassCount; pi++)
        {
            var id = new PassIdentifier(0, (uint)pi);
            string[] kws;
            try { kws = ShaderUtil.GetPassKeywords(shader, in id).Select(k => k.name).OrderBy(k => k, StringComparer.Ordinal).ToArray(); }
            catch (Exception e) { kws = new[] { "!error: " + e.Message }; }
            keywordRows.Add($"    {Q(sub.GetPass(pi).Name)}: [{string.Join(", ", kws.Select(Q))}]");
        }
        json.Append(string.Join(",\n", keywordRows));
        json.Append("\n  },\n");

        // Baseline: every platform x stage x pass, default settings.
        ApplySettingDefaults();
        var cases = new List<string>();
        foreach (var platform in Platforms) ProbePlatform(data, platform, "baseline", cases, allPasses: true);

        // Player settings: one change at a time on a desktop and a mobile target.
        var variations = SettingVariations();
        foreach (var variation in variations)
        {
            bool applied;
            try { applied = variation.apply(); }
            catch (Exception e) { Debug.LogWarning($"[DefineProbe] {variation.id}: {e.Message}"); applied = false; }
            if (!applied)
            {
                cases.Add($"    {{\"variation\": {Q(variation.id)}, \"error\": \"setting could not be applied\"}}");
                continue;
            }
            foreach (var platform in Platforms.Where(p => p.api != "" && p.id != "gamecore-xboxseries" && p.id != "webgpu-web"))
                ProbePlatform(data, platform, variation.id, cases, allPasses: false);
            try { variation.restore(); } catch (Exception e) { Debug.LogWarning($"[DefineProbe] restore {variation.id}: {e.Message}"); }
        }
        json.Append("  \"cases\": [\n");
        json.Append(string.Join(",\n", cases));
        json.Append("\n  ],\n");

        // What the editor applies per target and graphics tier (BuiltinShaderDefine).
        json.Append("  \"platformKeywords\": {\n");
        json.Append(string.Join(",\n", PlatformKeywordRows()));
        json.Append("\n  }\n}\n");

        File.WriteAllText(Path.Combine(outRoot, "define-probe.json"), json.ToString(), new UTF8Encoding(false));
        Debug.Log($"[DefineProbe] probed {names.Count} names, {cases.Count} cases -> {Path.Combine(outRoot, "define-probe.json")}");
    }

    static Shader WriteProbeShader(SortedSet<string> names)
    {
        Directory.CreateDirectory(GeneratedDir);
        var include = new StringBuilder();
        include.Append("// Generated by DefineProbe.cs\n");
        foreach (var n in names) include.Append($"#ifdef {n}\n__PROBE__ \"{n}\" = [{n}]\n#endif\n");
        File.WriteAllText(Path.Combine(GeneratedDir, "DefineProbeNames.hlsl"), include.ToString(), new UTF8Encoding(false));

        var sh = new StringBuilder();
        sh.Append($"Shader \"{ShaderName}\"\n{{\n    SubShader\n    {{\n");
        foreach (var pass in Passes)
        {
            sh.Append($"        Pass\n        {{\n            Name \"{pass.name}\"\n            HLSLPROGRAM\n");
            foreach (var line in pass.body) sh.Append($"            {line}\n");
            sh.Append("            #include \"DefineProbeNames.hlsl\"\n");
            sh.Append("            float4 vert(float4 p : POSITION) : SV_POSITION { return p; }\n");
            sh.Append("            half4 frag() : SV_Target { return 0; }\n");
            sh.Append("            ENDHLSL\n        }\n");
        }
        sh.Append("    }\n}\n");
        var shaderPath = Path.Combine(GeneratedDir, "DefineProbe.shader").Replace('\\', '/');
        File.WriteAllText(shaderPath, sh.ToString(), new UTF8Encoding(false));
        AssetDatabase.ImportAsset(GeneratedDir.Replace('\\', '/') + "/DefineProbeNames.hlsl", ImportAssetOptions.ForceUpdate);
        AssetDatabase.ImportAsset(shaderPath, ImportAssetOptions.ForceUpdate);
        var shader = AssetDatabase.LoadAssetAtPath<Shader>(shaderPath);
        if (shader == null) throw new Exception("probe shader failed to import");
        return shader;
    }

    static void ProbePlatform(ShaderData data, (string id, string platform, string target, string api) platform, string variation, List<string> cases, bool allPasses)
    {
        bool okPlatform = Enum.TryParse(platform.platform, out ShaderCompilerPlatform compilerPlatform);
        bool okTarget = Enum.TryParse(platform.target, out BuildTarget buildTarget);
        if (!okPlatform || !okTarget)
        {
            cases.Add($"    {{\"variation\": {Q(variation)}, \"platform\": {Q(platform.id)}, \"error\": {Q($"unknown enum: {(okPlatform ? "" : platform.platform)} {(okTarget ? "" : platform.target)}".Trim())}}}");
            return;
        }
        bool supported = BuildPipeline.IsBuildTargetSupported(BuildPipeline.GetBuildTargetGroup(buildTarget), buildTarget);
        var restoreApi = UseGraphicsApi(buildTarget, platform.api);
        try { ProbePasses(data, platform.id, compilerPlatform, buildTarget, supported, variation, cases, allPasses); }
        finally { restoreApi(); }
    }

    static void ProbePasses(ShaderData data, string platformId, ShaderCompilerPlatform compilerPlatform, BuildTarget buildTarget, bool supported, string variation, List<string> cases, bool allPasses)
    {
        var sub = data.GetSubshader(0);
        for (int pi = 0; pi < sub.PassCount; pi++)
        {
            var pass = sub.GetPass(pi);
            if (!allPasses && pass.Name != "Default" && pass.Name != "Target45") continue;
            foreach (var stage in Stages)
            {
                if (pass.Name != "Tess" && stage.type != ShaderType.Vertex && stage.type != ShaderType.Fragment) continue;
                // Instancing passes also run with INSTANCING_ON enabled.
                var keywordSets = pass.Name.StartsWith("InstOpt") || pass.Name == "Instancing"
                    ? new[] { new string[0], new[] { "INSTANCING_ON" } }
                    : pass.Name == "Default" && variation == "baseline"
                        ? new[] { new string[0] }.Concat(ImplicitKeywords.Select(k => new[] { k })).ToArray()
                        : new[] { new string[0] };
                foreach (var keywords in keywordSets)
                {
                    string row;
                    try
                    {
                        var result = pass.PreprocessVariant(stage.type, keywords, compilerPlatform, buildTarget, false);
                        var code = (result.PreprocessedCode ?? "").Replace("\r", "");
                        if (variation == "baseline" && (pass.Name == "Default" || pass.Name == "Tess") && keywords.Length == 0)
                        {
                            var rawDir = Path.GetFullPath(Path.Combine(Application.dataPath, "..", "OracleOutput", "define-probe-raw"));
                            Directory.CreateDirectory(rawDir);
                            File.WriteAllText(Path.Combine(rawDir, $"{platformId}.{pass.Name}.{stage.id}.hlsl"), code, new UTF8Encoding(false));
                        }
                        // Unity 6000.6.11: for Vulkan the output holds every program of
                        // the pass behind a binary header (fragment, then vertex); for
                        // GLES3 / GLCore only the vertex request returns code. Split the
                        // output into programs and label each by its SHADER_STAGE_* probe.
                        var chunks = SplitPrograms(code.Replace("\0", ""));
                        var chunkJson = chunks.Select(c => $"{{\"stage\": {Q(c.stage)}, \"defines\": {{{string.Join(", ", c.defines.Select(d => $"{Q(d.Key)}: {Q(d.Value)}"))}}}}}");
                        var own = chunks.FirstOrDefault(c => c.stage == stage.id);
                        var defines = (own.defines ?? new SortedDictionary<string, string>()).Select(d => $"{Q(d.Key)}: {Q(d.Value)}");
                        var messages = string.Join("\n", (result.Messages ?? new ShaderMessage[0]).Select(m => $"{m.severity}: {m.message}"));
                        row = $"    {{\"variation\": {Q(variation)}, \"platform\": {Q(platformId)}, \"targetSupported\": {(supported ? "true" : "false")}, \"pass\": {Q(pass.Name)}, \"stage\": {Q(stage.id)}, \"keywords\": [{string.Join(", ", keywords.Select(Q))}], \"success\": {(result.Success ? "true" : "false")}, \"bytes\": {code.Length}, \"messages\": {Q(messages)}, \"defines\": {{{string.Join(", ", defines)}}}, \"chunks\": [{string.Join(", ", chunkJson)}]}}";
                    }
                    catch (Exception e)
                    {
                        row = $"    {{\"variation\": {Q(variation)}, \"platform\": {Q(platformId)}, \"pass\": {Q(pass.Name)}, \"stage\": {Q(stage.id)}, \"error\": {Q(e.GetType().Name + ": " + e.Message)}}}";
                    }
                    cases.Add(row);
                }
            }
        }
    }

    static readonly Regex ProgramStart = new Regex(@"ne 1 ""Assets/DefineProbeGenerated/DefineProbe\.shader""");
    static readonly Regex StageProbe = new Regex(@"__PROBE__\s+""SHADER_STAGE_(\w+)""");

    static List<(string stage, SortedDictionary<string, string> defines)> SplitPrograms(string code)
    {
        var starts = ProgramStart.Matches(code).Cast<Match>().Select(m => m.Index).ToList();
        if (starts.Count == 0) starts.Add(0);
        var list = new List<(string, SortedDictionary<string, string>)>();
        for (int i = 0; i < starts.Count; i++)
        {
            var text = code.Substring(starts[i], (i + 1 < starts.Count ? starts[i + 1] : code.Length) - starts[i]);
            var defines = new SortedDictionary<string, string>(StringComparer.Ordinal);
            foreach (Match m in ProbeLine.Matches(text)) defines[m.Groups[1].Value] = m.Groups[2].Value.Trim();
            if (defines.Count == 0) continue;
            var stageMatch = StageProbe.Match(text);
            var stage = stageMatch.Success ? stageMatch.Groups[1].Value.ToLowerInvariant() : "?";
            if (stage == "ray_tracing") stage = "raytracing";
            list.Add((stage, defines));
        }
        return list;
    }

    // ---- player settings ---------------------------------------------------

    // Targets whose player settings the variations change (those not in this
    // editor's enums are skipped).
    static BuildTargetGroup[] SettingGroups() =>
        new[] { "Standalone", "Android", "iOS", "tvOS", "VisionOS", "WSA" }
            .Select(n => Enum.TryParse(n, out BuildTargetGroup g) ? g : BuildTargetGroup.Unknown)
            .Where(g => g != BuildTargetGroup.Unknown).ToArray();
    static BuildTarget[] SettingTargets() =>
        new[] { "StandaloneWindows64", "Android", "iOS", "tvOS", "VisionOS", "WSAPlayer" }
            .Select(n => Enum.TryParse(n, out BuildTarget t) ? t : BuildTarget.NoTarget)
            .Where(t => t != BuildTarget.NoTarget).ToArray();
    static NamedBuildTarget[] SettingNamedTargets() => SettingGroups().Select(NamedBuildTarget.FromBuildTargetGroup).ToArray();

    // The settings each run starts from (summarize-define-probe.mjs
    // SETTING_GROUPS defaults). The project keeps one value per build target,
    // so without this the baseline reads whatever an earlier run or the editor
    // left there (tvOS was Low and UWP High before their modules were installed).
    internal static void ApplySettingDefaults()
    {
        PlayerSettings.colorSpace = ColorSpace.Linear;
        foreach (var t in SettingNamedTargets()) PlayerSettings.SetNormalMapEncoding(t, NormalMapEncoding.XYZ);
        PlayerSettings.SetShaderPrecisionModel(ShaderPrecisionModel.PlatformDefault);
        SetLightmapEncoding(1);
    }

    internal static List<(string id, Func<bool> apply, Action restore)> SettingVariations()
    {
        var list = new List<(string, Func<bool>, Action)>();

        var colorSpace = PlayerSettings.colorSpace;
        list.Add(("colorspace-gamma", () => { PlayerSettings.colorSpace = ColorSpace.Gamma; return PlayerSettings.colorSpace == ColorSpace.Gamma; }, () => PlayerSettings.colorSpace = colorSpace));
        list.Add(("colorspace-linear", () => { PlayerSettings.colorSpace = ColorSpace.Linear; return PlayerSettings.colorSpace == ColorSpace.Linear; }, () => PlayerSettings.colorSpace = colorSpace));

        foreach (var encoding in new[] { NormalMapEncoding.XYZ, NormalMapEncoding.DXT5nm })
        {
            var targets = SettingNamedTargets();
            var saved = targets.Select(t => PlayerSettings.GetNormalMapEncoding(t)).ToArray();
            list.Add(($"normalmap-{encoding}".ToLowerInvariant(), () => { foreach (var t in targets) PlayerSettings.SetNormalMapEncoding(t, encoding); return true; },
                () => { for (int i = 0; i < targets.Length; i++) PlayerSettings.SetNormalMapEncoding(targets[i], saved[i]); }));
        }

        var precision = PlayerSettings.GetShaderPrecisionModel();
        list.Add(("precision-unified", () => { PlayerSettings.SetShaderPrecisionModel(ShaderPrecisionModel.Unified); return true; }, () => PlayerSettings.SetShaderPrecisionModel(precision)));
        list.Add(("precision-platformdefault", () => { PlayerSettings.SetShaderPrecisionModel(ShaderPrecisionModel.PlatformDefault); return true; }, () => PlayerSettings.SetShaderPrecisionModel(precision)));

        // Lightmap encoding (Low / Normal / High) is internal API.
        foreach (var (quality, label) in new[] { (0, "low"), (1, "normal"), (2, "high") })
        {
            list.Add(($"lightmap-encoding-{label}", () => SetLightmapEncoding(quality), () => SetLightmapEncoding(1)));
        }

        // HDR cubemap / lightmap streaming etc. are not shader defines; virtual
        // texturing needs an editor restart, so it is only read from GraphicsSettings.
        return list;
    }

    static bool SetLightmapEncoding(int quality)
    {
        var groups = SettingGroups();
        var methods = typeof(PlayerSettings).GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
            .Where(m => m.Name.StartsWith("SetLightmapEncodingQualityForPlatform") && m.GetParameters().Length == 2).ToArray();
        foreach (var m in methods)
        {
            var ps = m.GetParameters();
            var p1 = ps[1].ParameterType;
            if (!p1.IsEnum) continue;
            var value = Enum.ToObject(p1, quality);
            if (ps[0].ParameterType == typeof(BuildTargetGroup))
            {
                foreach (var g in groups) m.Invoke(null, new object[] { g, value });
                return true;
            }
            if (ps[0].ParameterType == typeof(BuildTarget))
            {
                foreach (var t in SettingTargets()) m.Invoke(null, new object[] { t, value });
                return true;
            }
            if (ps[0].ParameterType == typeof(NamedBuildTarget))
            {
                foreach (var t in SettingNamedTargets()) m.Invoke(null, new object[] { t, value });
                return true;
            }
        }
        Debug.LogWarning("[DefineProbe] lightmap encoding setter not found: " + string.Join(", ", typeof(PlayerSettings).GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic).Where(m => m.Name.Contains("LightmapEncoding")).Select(m => m.ToString())));
        return false;
    }

    // ShaderUtil.GetShaderPlatformKeywordsForBuildTarget(platform, target, tier):
    // the BuiltinShaderDefine set the editor applies for a target, per graphics tier.
    static IEnumerable<string> PlatformKeywordRows()
    {
        var rows = new List<string>();
        var method = typeof(ShaderUtil).GetMethods(BindingFlags.Static | BindingFlags.Public | BindingFlags.NonPublic)
            .Where(m => m.Name == "GetShaderPlatformKeywordsForBuildTarget").OrderByDescending(m => m.GetParameters().Length).FirstOrDefault();
        if (method == null) return new[] { "    \"_note\": [\"ShaderUtil.GetShaderPlatformKeywordsForBuildTarget not found\"]" };
        foreach (var platform in Platforms)
        {
            if (!Enum.TryParse(platform.platform, out ShaderCompilerPlatform cp) || !Enum.TryParse(platform.target, out BuildTarget bt)) continue;
            foreach (var tier in new[] { GraphicsTier.Tier1, GraphicsTier.Tier2, GraphicsTier.Tier3 })
            {
                if (method.GetParameters().Length < 3 && tier != GraphicsTier.Tier1) continue;
                var key = method.GetParameters().Length == 3 ? $"{platform.id}:{tier}" : platform.id;
                try
                {
                    var args = method.GetParameters().Length == 3 ? new object[] { cp, bt, tier } : new object[] { cp, bt };
                    var result = method.Invoke(null, args) as System.Collections.IEnumerable;
                    var list = result == null ? new List<string>() : result.Cast<object>().Select(o => o.ToString()).ToList();
                    rows.Add($"    {Q(key)}: [{string.Join(", ", list.Select(Q))}]");
                }
                catch (Exception e)
                {
                    rows.Add($"    {Q(key)}: [{Q("!error: " + (e.InnerException ?? e).Message)}]");
                }
            }
        }
        return rows;
    }

    static string Q(string s)
    {
        var sb = new StringBuilder("\"");
        foreach (var c in s ?? "")
        {
            switch (c)
            {
                case '"': sb.Append("\\\""); break;
                case '\\': sb.Append("\\\\"); break;
                case '\n': sb.Append("\\n"); break;
                case '\r': break;
                case '\t': sb.Append("\\t"); break;
                default:
                    if (c < 0x20) sb.Append($"\\u{(int)c:x4}"); else sb.Append(c);
                    break;
            }
        }
        return sb.Append('"').ToString();
    }
}
