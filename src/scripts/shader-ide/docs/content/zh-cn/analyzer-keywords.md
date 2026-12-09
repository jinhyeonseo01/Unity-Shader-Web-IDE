---
title: 分析器与关键字
summary: 宿主着色器与 Pass、渲染环境、预设与单个关键字，以及变淡的代码
section: analysis
order: 10
updated: 2026-12-10
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Unity 着色器会针对每一种关键字组合分别编译。像 `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` 这样声明的关键字是否开启，决定了哪些 `#if` 块参与编译、哪些被去掉。IDE 用你选择的关键字求值 `#if`，并 **把不会编译的块变淡**。跳转到定义和悬停也跟随开启的分支。

[![在当前关键字下不会编译的 #if 块变淡](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

选择这些关键字的地方就是 **分析器**。

## 打开分析器

- 左侧栏的 **分析器** 按钮（放大镜）。它在侧面板中打开，再点一次可以收起。窄屏时按钮在编辑器工具栏左端，分析器以抽屉形式盖在编辑器上打开。
- 面板顶部的 **弱化非活动代码** 开关与 [显示设置](?doc=display-settings) 中的是同一个设置，可以一边切换关键字一边开关。

[![分析器面板](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## 宿主 .shader 与 Pass

`.hlsl` 头文件自己并不知道有哪些关键字：声明它们的是 include 它的着色器 Pass。

- **宿主 .shader**：使用这个头文件的着色器。初始为索引分析这个头文件时使用的着色器。例如 `LitForwardPass.hlsl` 对应 `Lit.shader`。
- **Pass**：列出该着色器中 include 这个文件的 Pass，显示名称和 LightMode 标签。**自动** 是索引使用的 Pass：优先 Forward Pass，否则选文件最少的 Pass（`自动：ForwardLit (UniversalForward)`）。选择其他 Pass，就会改在那个 Pass 中分析这个文件。
- 下方的蓝色框概括了这个文件当前所处的分析上下文。
- `.shader` 文件有自己的 Pass，因此不需要宿主。
- 没有任何着色器 Pass include 的头文件以及工作区文件会单独分析，没有宿主。

## 渲染环境

**宏连接** 框中 **预设 · 渲染环境** 标签页下方的 **渲染环境**，按 Unity 中 URP Asset Inspector的方式选择设置。IDE 用这些设置开启的 URP 关键字和平台 define 进行分析。

- **平台**：构建目标的图形 API（D3D11、Vulkan Android、Metal iOS……）。不同平台会改变 Unity 添加的 define（`SHADER_API_*`、`UNITY_NO_DXT5nm` 等）。无法直接测量的平台会标记为 **推断**。
- **环境预设**：URP 模板中的 **PC Forward+**（PC_RPAsset），只换了渲染路径的同一资源 **PC Forward**、**PC Deferred**、**PC Deferred+**，**Mobile Forward**（Mobile_RPAsset），以及关闭所有 URP 关键字的 **关闭**。修改下面任意一个值都会变成 **自定义**。场景假设、平台和 Player · Graphics 设置保持不变。
- **Rendering / Lighting / Shadows / Renderer Features / Other**：URP Asset 和渲染器的设置，包括渲染路径（Forward、Forward+、Deferred、Deferred+）、附加光源、阴影级联、SSAO、贴花等。
- **Player · Graphics**：不是关键字的引擎设置，例如颜色空间和法线贴图编码。
- **场景假设**：仅凭设置无法决定的内容：主光源是否投射阴影、光源是否带 cookie、混合光照的光照模式、雾等。

下方的摘要列出这个环境在 Forward Pass 中开启的关键字。把鼠标悬停在关键字上，可以看到是哪些设置开启了它。GBuffer、DepthNormals 等其他 Pass 会用适合它们的关键字分析（例如 Deferred 只在 GBuffer Pass 中开启 `_RENDER_PASS_ENABLED`）。

在 **单独宏** 标签页中开启或关闭由环境决定的关键字，它就会作为 **覆盖** 保留下来；摘要会列出被覆盖的关键字。**清除覆盖** 会回到环境的值。渲染环境保存在这个浏览器中，也包含在宏设置导出中。

## 材质与着色器预设

同一标签页上方的 **材质与着色器** 预设选择材质和对象开启的关键字。它不会改动渲染环境，因此任何预设都可以和任何环境预设搭配。

| 预设 | Pass | 开启的内容 |
|---|---|---|
| 无 | — | 不开启任何材质关键字 |
| Lit | Lit ForwardLit | GPU 实例化，法线、金属度、遮蔽和自发光贴图 |
| ComplexLit | ComplexLit ForwardLit | Lit 加清漆（`_CLEARCOAT`） |
| Terrain Lit | TerrainLit ForwardLit | 光照贴图、法线与遮罩贴图、高度混合、逐像素地形法线 |
| Lit + Lightmaps | Lit ForwardLit | 使用光照贴图的对象上的 Lit（`LIGHTMAP_ON`、定向光照贴图）。Shadowmask 在场景假设的 **混合光照的光照模式** 中选择 |
| Lit + DOTS Instancing | Lit ForwardLit | 用 DOTS 实例化（Entities Graphics）代替 GPU 实例化 |
| Lit + Motion Vectors | Lit MotionVectors | GPU 实例化、LOD 交叉淡化、预计算速度 |
| Lit + XR Single Pass | Lit ForwardLit | Lit 加 XR Single Pass Instanced（`STEREO_INSTANCING_ON`） |
| Unlit | Unlit Unlit | GPU 实例化 |
| SimpleLit | SimpleLit ForwardLit | GPU 实例化，法线、高光和自发光贴图 |
| BakedLit | BakedLit BakedLit | GPU 实例化，法线贴图，光照贴图（`LIGHTMAP_ON`、定向光照贴图） |
| Particles Unlit | ParticlesUnlit ForwardLit | 透明表面，软粒子 |
| Particles Lit | ParticlesLit ForwardLit | 透明表面，法线贴图，软粒子 |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU 实例化，最高风质量，法线贴图，色调变化 |

其他配置由环境预设加设置组成：Deferred 和 Deferred+ 是环境预设，贴花在 **Renderer Features**，反射探针旋转在 **Other**，Adaptive Probe Volumes 在 **Lighting**，带 cookie 的光源是场景假设。

选择预设后再修改关键字，预设名会变成 **自定义**。**宏连接** 框顶部的 **导出宏设置** 和 **导入宏设置** 把当前的关键字组合与渲染环境（平台、设置、场景假设、覆盖）保存到文件并重新读取。导入不含环境的旧文件时会保留当前环境，与之不同的关键字会成为覆盖。

## 单个关键字

[![单独宏列表](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

**单独宏** 标签页逐个开启或关闭关键字。点击一行即可切换；悬停可以看到说明。顶部的搜索框在滚动列表时保持不动。

- 点击分区标题可以折叠或展开，旁边的数字是分区中的条目数。最初只展开 **当前着色器上下文**，搜索时会展开有匹配项的分区。
- **当前着色器上下文** 按 `#pragma` 行（关键字组）列出关键字。只有一个关键字的组（`multi_compile _ _FOG`）是开关；有多个关键字的组是单选列表（**关闭** 或 **无** 会关闭整组）。悬停在组上可以看到它声明在哪里。由渲染环境开启的关键字下方会显示 **由以下设置开启**（开启它的设置、场景假设或平台）。

| 分区 | 内容 |
|---|---|
| 当前着色器上下文 | 分析这个文件的 Pass 用 `#pragma` 声明的所有关键字。同时出现在下面分区中的关键字会注明所属分区 |
| URP Asset / Renderer | 主光源与附加光源、阴影与软阴影、光照层与 Cookie、渲染路径（集群光照循环、原生渲染 Pass、G-buffer 法线）、渲染层、LOD 交叉淡化、Alpha 输出 |
| GI / 探针 | 探针体积、SH 求值、反射探针的混合/盒体投影/图集、光照贴图双三次采样、Shadowmask 与 Subtractive 混合 |
| Renderer Feature | Renderer Feature 开启的关键字：屏幕空间环境光遮蔽与辐照度、屏幕空间阴影、DBuffer 贴花、屏幕空间反射 |
| 对象 / 引擎状态 | 引擎按每次绘制设置的关键字：对象上的光照贴图、实例化、雾模式、XR 立体、精确光源阴影 Pass、调试视图 |
| 材质 | 材质 Inspector 设置的关键字（Lit、SimpleLit、ComplexLit、Terrain、Particles），例如 `_NORMALMAP`、`_EMISSION` |
| Shader Graph | Shader Graph 写入其生成着色器的 define：`SHADERGRAPH_PREVIEW`（图编辑器的所有预览）和 `SHADERGRAPH_PREVIEW_MAIN`（主预览）。打开后可按预览的编译方式阅读 Custom Function 文件。与 Unity 设置一样，即使没有声明也会被定义 |
| Unity Player 设置 | 不是关键字，而是 Unity 根据 Player 设置定义的 define（颜色空间、光照贴图与法线贴图编码、着色器精度、虚拟纹理、Vulkan pre-transform）。开启后即使没有声明也会被定义为 1 |
| 后处理 | 后处理、最终 blit、HDR 输出、超分辨率与镜头光晕 Pass 的关键字 |
| 2D / 自然 / 工具 | 2D 光源与精灵、SpeedTree、延迟光照、SSAO、屏幕空间反射、复制与 blit Pass 的关键字 |
| 已保存的自定义 | 列表中没有、由你自己添加的名称（**添加宏**）。保存在这个浏览器中 |

> 一个组（`multi_compile _ A B C`）中同一时间只会有一个关键字开启。当前着色器上下文列表遵守这条规则。如果在下面的分区中开启同一组的多个关键字，得到的是 Unity 永远不会编译的组合。

## 恢复

- 分析器中的 **重置桥接**：把当前文件的宿主和 Pass 恢复为自动。
- 只把被覆盖的关键字恢复为环境的值：**预设 · 渲染环境** 标签页中 **渲染环境** 下方的 **清除覆盖**。
- 把关键字、预设和渲染环境在内的一切恢复到初始状态：[显示设置](?doc=display-settings) 中的 **全部重置**。
