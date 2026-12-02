---
title: Graph — include relations
summary: Expand the include relations around one file
section: reading
order: 40
updated: 2026-12-01
---

**Graph** draws the `#include` relations around one file (the root) as nodes and lines. Use it to see which headers a shader pulls in, or the other way round, who uses a header.

[![Graph with Lit.shader as the root, and the graph controls](/images/ide-help/en/graph.webp)](/images/ide-help/en/graph.webp)

## Choosing the root

- Click a file in the Files panel on the left and it becomes the root.
- Or search for a path with **File search** at the top left (All, Shader, HLSL and Compute tabs).
- A node's target button makes that node the new root. The `‹` `›` buttons at the top right step through the roots you visited.

## Nodes

- A node shows its kind (SHADER, HLSL…), file name and package path. The root node has its own color.
- The arrow button opens the file on the Shaders page. The trash button removes the node from the graph for now (the root cannot be removed).
- `x2` or `x6` on a line means the same include appears several times.

## Graph Controls

Open the panel with the **Graph Controls** button at the top right.

- **Downstream**: expand toward the files the root includes. **Upstream**: expand toward the files that include the root.
- **Reference**: also draw the other include lines between the expanded nodes.
- **Depth**: how many steps to expand. If the graph gets too big, lower it to 1 or 2. Graphs over 1000 nodes are cut off.
- **Layout Tuning** (Center, Repel, Link, Radial, Link Dist) and **FPS** adjust the layout simulation. The refresh button resets the layout and settings.

Zoom with the mouse wheel, and drag an empty spot to pan.
