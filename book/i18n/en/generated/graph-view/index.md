---
title: "Shader Reference Graph Viewer"
description: "Include-based shader reference graph view for Unity urp-17.3.0."
---

# Shader Reference Graph Viewer

## Graph Viewer

<div data-shader-refgraph-root data-viewer-version="urp-17.3.0" class="shader-refgraph-root"></div>

> Controls
> - Mouse wheel scroll: zoom in/out
> - Middle-click drag: pan view
> - Left-click drag (empty space): pan view
> - Left-click (node): focus
> - Right-click: clear focus and pause simulation

> TIP
> Line semantics: Both solid and dashed lines represent valid reference relationships. Solid lines indicate primary (direct) references, while dashed lines indicate secondary (indirect) references. Blue indicates the file that issues the include call, and yellow indicates the file being included.
> If nodes keep moving and left-click focus is hard to lock, right-click once on empty space and then left-click again.

> The graph explores downstream/upstream references using include relationships only.

- Generated on: 2026-02-19
- Default target version: `urp-17.3.0`
- Code Viewer Index: [../urp-17.3.0/code/index.md](../urp-17.3.0/code/index.md)
