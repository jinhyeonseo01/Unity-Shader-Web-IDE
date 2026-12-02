---
title: 分析器与关键字
summary: 宿主着色器与 Pass、渲染环境、预设与单个关键字，以及变淡的代码
section: analysis
order: 10
updated: 2026-12-02
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Unity 着色器会针对每一种关键字组合分别编译。像 `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` 这样声明的关键字是否开启，决定了哪些 `#if` 块参与编译、哪些被去掉。IDE 用你选择的关键字求值 `#if`，并 **把不会编译的块变淡**。跳转到定义和悬停也跟随开启的分支。

[![在当前关键字下不会编译的 #if 块变淡](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

选择这些关键字的地方就是 **分析器**。

## 打开分析器

- 左侧栏的 **分析器** 按钮（放大镜）。它在侧面板中打开，再点一次可以收起。窄屏时按钮在编辑器工具栏左端，分析器以抽屉形式盖在编辑器上打开。
- 编辑器工具栏的 **详细设置** → **分析器** 标签页。对话框打开期间，侧面板会提示它正在设置对话框中打开，关闭对话框后会回来。

[![分析器面板](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## 宿主 .shader 与 Pass

`.hlsl` 头文件自己并不知道有哪些关键字：声明它们的是 include 它的着色器 Pass。

- **Host .shader**：使用这个头文件的着色器。打开文件时会自动选好。例如 `LitForwardPass.hlsl` 对应 `Lit.shader`。
- **Pass / Program Scope**：默认是 **Auto infer**，会找到 include 这个文件的 Pass（`Auto inferred: HLSLPROGRAM 113-190`）。从列表中选择其他块，就会改在那个 Pass 中分析这个文件。
- 下方的蓝色框概括了这个文件当前所处的分析上下文。
- `.shader` 文件有自己的 Pass，因此不需要宿主。

## 渲染环境

**直接宏连接** 框中的 **渲染环境** 标签页，按 Unity 中 URP Asset 检查器的方式选择设置。IDE 用这些设置开启的 URP 关键字和平台 define 进行分析。

- **平台**：构建目标的图形 API（D3D11、Vulkan Android、Metal iOS……）。不同平台会改变 Unity 添加的 define（`SHADER_API_*`、`UNITY_NO_DXT5nm` 等）。无法直接测量的平台会标记为 **推断**。
- **质量预设**：URP 模板中的 **PC**（PC_RPAsset）和 **Mobile**（Mobile_RPAsset）。修改下面任意一个值都会变成 **自定义**。
- **Rendering / Lighting / Shadows / Renderer Features / Other**：URP Asset 和渲染器的设置，包括渲染路径（Forward、Forward+、Deferred、Deferred+）、附加光源、阴影级联、SSAO、贴花等。
- **Player · Graphics**：不是关键字的引擎设置，例如颜色空间和法线贴图编码。
- **场景假设**：仅凭设置无法决定的内容：主光源是否投射阴影、光源是否带 cookie、混合光照的光照模式、雾等。

下方的摘要列出这个环境在 Forward Pass 中开启的关键字。把鼠标悬停在关键字上，可以看到是哪些设置开启了它。GBuffer、DepthNormals 等其他 Pass 会用适合它们的关键字分析（例如 Deferred 只在 GBuffer Pass 中开启 `_RENDER_PASS_ENABLED`）。

在 **单独宏** 标签页中开启或关闭由环境决定的关键字，它就会作为 **覆盖** 保留下来；摘要会列出被覆盖的关键字。**清除覆盖** 会回到环境的值。渲染环境保存在这个浏览器中，也包含在 JSON 导出中。

## 预设

在 **预设** 标签页中一次性选择一种典型配置。预设会同时设置材质关键字和渲染环境。选择后，环境的设置和场景假设会改变，覆盖会被清除；平台和 Player · Graphics 设置保持不变。

| 预设 | Pass | 开启的内容 |
|---|---|---|
| None | — | 不开启任何关键字 |
| Lit | Lit ForwardLit | PC 模板（Forward+、四级软阴影、附加光源阴影、SSAO、反射探针），加上 GPU 实例化、法线、金属度、遮蔽与自发光贴图 |
| ComplexLit | ComplexLit ForwardLit | Lit 加清漆（`_CLEARCOAT`） |
| Terrain Lit | TerrainLit ForwardLit | 光照贴图、法线与遮罩贴图、高度混合、逐像素地形法线 |
| Lit + Lightmaps | Lit ForwardLit | Lit 加 Shadowmask 模式的烘焙光照 |
| Lit + Forward+ | Lit ForwardLit | 场景中有 cookie 光源的 Lit |
| Lit + Deferred | Lit GBuffer | Deferred 渲染路径，不含贴花 |
| Lit + Deferred+ | Lit GBuffer | Deferred+ 渲染路径（带簇光源循环的 GBuffer） |
| Lit + Deferred Decals | Lit GBuffer | Deferred、精确 G-buffer 法线、DBuffer 贴花（MRT3）、贴花层 |
| Lit + Reflection Probes | Lit ForwardLit | Lit 加反射探针旋转 |
| Lit + DOTS Instancing | Lit ForwardLit | 用 DOTS 实例化（Entities Graphics）代替 GPU 实例化 |
| Lit + Motion Vectors | Lit MotionVectors | GPU 实例化、LOD 交叉淡化、预计算速度 |
| Lit + Probe L1 / L2 | Lit ForwardLit | 自适应探针体积（Adaptive Probe Volumes），L1 或 L2 |
| Lit (Mobile) | Lit ForwardLit | Mobile 模板（Forward、一级级联、无软阴影和附加光源阴影）。移动平台请自行选择 |
| Lit + XR Single Pass | Lit ForwardLit | Lit 加 XR Single Pass Instanced（`STEREO_INSTANCING_ON`） |

选择预设后再修改关键字或环境，预设名会变成 **自定义**。**导出 JSON** 和 **导入 JSON** 把当前的关键字组合与渲染环境（平台、设置、场景假设、覆盖）保存到文件并重新读取。导入不含环境的旧文件时会保留当前环境，与之不同的关键字会成为覆盖。

## 单个关键字

[![单独宏列表](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

**单独宏** 标签页逐个开启或关闭关键字。点击一行即可切换；悬停可以看到说明。顶部的搜索框在滚动列表时保持不动。

- 点击分区标题可以折叠或展开，旁边的数字是分区中的条目数。最初只展开 **Current Shader Context**，搜索时会展开有匹配项的分区。
- **Current Shader Context** 按 `#pragma` 行（关键字组）列出关键字。只有一个关键字的组（`multi_compile _ _FOG`）是开关；有多个关键字的组是单选列表（**关闭** 或 **无** 会关闭整组）。悬停在组上可以看到它声明在哪里。由渲染环境开启的关键字下方会显示 **Enabled by**（开启它的设置、场景假设或平台）。

| 分区 | 内容 |
|---|---|
| Current Shader Context | 分析这个文件的 Pass 用 `#pragma` 声明的所有关键字。同时出现在下面分区中的关键字会注明所属分区 |
| URP Lighting | 主光源与附加光源、阴影、Forward 与 Deferred、贴花、簇光源循环 |
| GI / Probe / Screen | 光照贴图、探针体积、反射探针、屏幕空间光照 |
| Material / Surface | Lit、ComplexLit、Terrain 材质的功能，例如 `_NORMALMAP`、`_EMISSION` |
| Engine / Platform | 由引擎和管线开启的关键字：实例化、XR、雾、LOD、调试显示 |
| Unity settings and device | 不是关键字的 Unity 设置与设备 define（颜色空间、法线贴图编码、着色器精度……）。开启后即使没有声明也会被定义为 1 |
| Post-processing | 后处理、最终 blit、HDR 输出与超分辨率 Pass 的关键字 |
| 2D / Nature / Utility | 2D 光源、SpeedTree、延迟光照、复制与 blit Pass 的关键字 |
| Saved Custom | 列表中没有、由你自己添加的名称（**Add Macro**）。保存在这个浏览器中 |

> 一个组（`multi_compile _ A B C`）中同一时间只会有一个关键字开启。Current Shader Context 列表遵守这条规则。如果在下面的分区中开启同一组的多个关键字，得到的是 Unity 永远不会编译的组合。

## 恢复

- 分析器中的 **Reset Bridge**：把当前文件的宿主和 Pass 恢复为自动。
- 只把被覆盖的关键字恢复为环境的值：**渲染环境** 标签页中的 **清除覆盖**。
- 把关键字、预设和渲染环境在内的一切恢复到初始状态：[显示设置](?doc=display-settings) 中的 **重置设置**。
