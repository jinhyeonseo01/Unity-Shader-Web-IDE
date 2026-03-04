# 故障排查 FAQ

## 1) 出现 “Symbol load failed”

现象：
- 工具栏出现符号加载失败标识
- 跨文件 IntelliSense 能力变弱

处理：
1. 点击工具栏 `Retry`
2. 检查 Index/Graph 是否恢复可用
3. 必要时刷新页面后重试

说明：
- 加载器已内置有限重试与缓存回退，应对短暂网络问题。

## 2) 高亮没有预期明显

可能原因：
- 符号仍在加载或已失败
- 预处理上下文很重（`#if`、`#ifdef`、`defined(...)`）
- Token 位于注释/字符串上下文

处理：
1. 先确认工具栏符号状态
2. 重新打开文件或变更光标上下文后再观察
3. 在 Workspaces 校验 include/macro 上下文

## 3) F12 能跳转，但颜色仍未升级

原因：
- Definition 与 semantic token 提升的判定相关但不完全相同。
- 如果 call/binding 上下文不完整，语义提升会保持保守。

处理：
1. 确认符号已完全加载
2. 检查 token 是否位于 inactive 预处理分支
3. 在 Workspaces 简化调用结构后复测

## 4) Workspaces 无法编辑

检查：
- 模式选择器是否为 `Edit`
- 当前文件是否为 workspace 文件（而非内置只读文件）

处理：
- 内置文件请先执行 `Localize To Workspace` 再编辑。

## 5) 分享链接无法复现预期状态

可能原因：
- URL 被截断或编码被改写
- 浏览器对超长 URL 的策略限制

处理：
1. 重新分享原始完整 URL
2. 载荷过大时改用 ZIP 导入导出

## 6) Graph/Index 跳转位置不符合预期

检查：
- 目标文件是否存在于当前 manifest
- 当前语言路由是否一致（`/ide` 与 `/zh/ide`）

处理：
1. 在同一路由语言下重试
2. 先从 Files 面板打开目标文件，再执行跳转
