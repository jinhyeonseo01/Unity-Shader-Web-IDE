---
title: Getting started
summary: What this IDE does and how the screen is laid out
section: start
order: 10
updated: 2026-12-01
aliases: [overview]
---

This IDE reads the shader sources of the Unity 6 URP and Core packages in the browser, with nothing to install. Hover an identifier to see where it is defined, and press `F12` to follow a definition into another file. Turn keywords (`#pragma multi_compile`) on and off, and the `#if` blocks that do not compile with them fade out. To try changes yourself, create files in **Workspaces** or copy a package file there.

## Screen layout

[![IDE screen layout](/images/ide-help/en/layout.webp)](/images/ide-help/en/layout.webp)

1. **Top menu**: Shaders (read code), Workspaces (edit your own files), Index (symbol search), Graph (include relations), Documents (these docs), Files (every source file). The language picker is at the far right.
2. **Files panel**: the file tree by package, with search. See [Finding files](?doc=files-and-search).
3. **Outline panel**: the functions, structs and macros of the current file. Click one to jump to its line.
4. **Editor toolbar**: back and forward, view/edit mode, export, copy link, copy embed, and **Detailed Settings**.
5. **Editor**: where you read code. Hover, go to definition and completion work here.
6. **Tool panel**: shows the analyzer (host shader, pass, keywords) or the display settings.
7. **Tool rail** (right edge): picks the tool for the tool panel. Click the same button again to collapse the panel.

Collapse and expand the Files and Outline panels with the button in their header, and drag a panel edge to resize it (double-click for the default width).

## Your first five minutes

1. On the **Start** tab, open a file from one of the topic cards (surface shaders, lighting and BRDF, shadows…). For other files, press `/` to jump to the file search.
2. Hover a function name to see its signature and where it is defined. Press `F12` (or `Ctrl`+click) to go there, and `Alt+←` to come back.
3. With an `.hlsl` file open, open the **Analyzer** on the right rail. The shader and pass that include the file are picked for you, and changing the preset changes which blocks fade out.
4. To share your current position, click **Copy link** in the toolbar. The file and line go into the address.

## What is saved

- Open tabs, cursor positions, panel states and analyzer settings are saved in this browser and come back the next time you open the IDE.
- Workspaces files are kept in browser storage too. Clearing site data removes them, so export important work as a ZIP.
- A file and line in the address (`?file=…&line=…`) or a shared link takes priority over the saved state.

## Phones and narrow screens

[![Phone layout](/images/ide-help/en/mobile.webp)](/images/ide-help/en/mobile.webp)

At 980px wide or less, the code area gets as much room as possible.

- The Files panel starts collapsed and closes again after you pick a file or symbol. The panel buttons sit at the left end of the toolbar.
- The right tool panel and the minimap are hidden. Open the analyzer and display settings from the **Detailed Settings** button (an icon) in the toolbar.
- The zoom buttons float at the bottom right of the editor.
