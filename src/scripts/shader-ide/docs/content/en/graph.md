---
title: Graph — include relations
summary: Expand the include relations around one file
section: reading
order: 40
updated: 2026-12-08
---

**Graph** draws the `#include` relations around one file (the root) as nodes and lines. Use it to see which headers a shader pulls in, or the other way round, who uses a header.

[![Graph with Lit.shader as the root, and the graph controls](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Choosing the root

- Click a file in the Files panel on the left and it becomes the root. Workspace files are under `Assets` at the top.
- Or search for a path with **File search** at the top left (All, Shader, HLSL and Compute tabs).
- Double-click a node to make it the new root; its target button does the same. The `‹` `›` buttons at the top right step through the roots you visited.

## Moving around

- Drag an empty spot to pan; zoom with the mouse wheel or the trackpad.
- Buttons at the bottom right: `−` `+` zoom out and in, the percentage in the middle goes back to 100%, the fit button shows the whole graph and the target button centers the root. Double-clicking an empty spot also fits the whole graph.
- When you change the root or the direction, the whole graph is shown if it fits at a readable size; otherwise the root is centered.
- Zoomed far out, a node shows only its file name, large.
- The band at the bottom left says what you are looking at: the root, the direction, the depth and the number of files.

## Nodes

- A node shows its kind (SHADER, HLSL…), file name and package path. Click a node to keep it and its lines highlighted; click an empty spot to let go.
- The arrow button opens the file on the Shaders page. The trash button removes the node from the graph for now (the root cannot be removed).
- Files of the workspace (`Assets/…`) appear in the graph too: nodes with a dashed green outline, whose includes are resolved by the same rules as the editor's analysis. Their arrow button opens the file on the Workspaces page.
- `x2` or `x6` on a line means the same include appears several times.

## Graph Controls

Open the panel with the **Graph Controls** button at the top right; `Esc` closes it.

- **Includes**: expand toward the files the root includes. **Included by**: expand toward the files that include the root.
- **All include edges**: also draw, in orange, the includes left out of the tree (lines to a file that is included from several places).
- **Depth**: how many steps to expand. If the graph gets too big, lower it to 1 or 2. Graphs over 1000 nodes are cut off.
- **How to read**: what the root, the file kinds and the line colors mean.
- **Advanced: layout and motion** (folded at first): the layout simulation's Center, Repel, Link, Radial and Link Dist, and FPS. The refresh button resets the layout and settings.
