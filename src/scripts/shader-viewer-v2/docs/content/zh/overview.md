# IDE 概览

这个 IDE 用于浏览 Unity URP/Core 着色器，并在浏览器中进行编辑实验。  
核心流程是：`只读参考分析（Shader Viewer）` + `可编辑沙盒（Workspaces）`。

## 3 分钟上手

1. 打开 `/zh/ide`，在 **快速开始** 标签中点一个文件。
2. 用 `F12` / `Shift+F12` 查看定义和引用。
3. 需要修改时切到 **Workspaces**。
4. 用 **Index** 搜索符号并跳转源码。
5. 用 **Graph** 查看 include 关系。

## 各页面用途

- `Shader Viewer` (`/zh/ide`)
- 浏览内置项目文件（只读）
- 适合阅读源码与语义导航
- `Workspaces` (`/zh/ide/workspaces`)
- 浏览器内可编辑虚拟 `Assets` 树
- 文件/文件夹管理 + ZIP 导入导出
- `Index` (`/zh/ide/index`)
- 按名称/类型/详情/路径搜索 schema 4.0 符号
- 直接跳转到源码位置
- `Graph` (`/zh/ide/graph`)
- 可视化 include 关系
- 在左侧选文件可切换图根节点
- `Documents` (`/zh/ide/docs`)
- 内置使用手册页面（当前区域）

## 推荐使用流

1. **阅读**：在 Shader Viewer 打开内置文件
2. **定位**：用 Index 缩小目标范围
3. **理解依赖**：在 Graph 查看 include 链
4. **实验**：在 Workspaces 编辑
5. **共享/复现**：使用分享链接或 ZIP 导出

## 状态提示说明

- `Loading symbols...`：项目符号正在后台加载
- `Symbol load failed...`：跨文件 IntelliSense 能力受限
- `Retry`：手动重试符号加载
- 加载完成后：diagnostics 与 semantic tokens 会刷新

## 行为规则（用户视角）

- 词法高亮始终可用。
- 语义高亮仅在符号解析可靠时应用。
- 内置项目文件是只读；要修改请用 Workspaces。
- 预处理密集区域在符号完全解析前会更保守。

## 标签恢复与深链

- Code/Workspaces 会保留：
- 已打开标签
- 当前活动标签
- 每个文件的光标位置
- 返回页面时会自动恢复快照。
- 显式深链（`?file=&line=&col=`）和工作区分享载荷优先级更高。

## 语言与路由

- 可通过右上角语言选择器切换语言。
- 切换时会保留当前页面上下文（code/index/graph/docs）。
