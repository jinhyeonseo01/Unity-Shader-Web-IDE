---
title: Core Shortcuts
summary: Most-used keys and Workspaces edit actions
section: overview
order: 20
---

# Shortcuts and Context Menus

This IDE uses Monaco, so it follows VS Code-style shortcuts where possible.  
`Ctrl(Cmd)` means `Ctrl` on Windows/Linux and `Cmd` on macOS.

## Most used

- Definition/reference: `F12`, `Shift+F12`, `Alt+F12` (Peek)
- Completion: `Ctrl(Cmd)+Space`
- Search/Go: `Ctrl(Cmd)+F`, `Ctrl(Cmd)+G`, `Alt+Left/Right`
- Tabs: `Ctrl(Cmd)+W`
- Save/Export: `Ctrl(Cmd)+S` (session snapshot), `Ctrl(Cmd)+Shift+S` (export)

## Definition and references (code editor)

- `F12`: Go to Definition
- `Shift+F12`: Find References
- `Alt+F12`: Peek Definition
- `Ctrl(Cmd)+Click`: Go to Definition by mouse
- `Ctrl(Cmd)+Enter`: Alternative for Go to Definition (useful if browser intercepts `F12`)
- `Alt+Left` / `Alt+Right`: Back / Forward in navigation history

## Search and editing (code editor)

- `Ctrl(Cmd)+F`: Find
- `Ctrl(Cmd)+H`: Replace (only in Workspaces Edit mode)
- `Ctrl(Cmd)+/`: Toggle line comment (Edit mode only)
- `Alt+Up / Alt+Down`: Move line (Edit mode only)
- `Alt+Shift+Up / Alt+Shift+Down`: Copy line (Edit mode only)
- `Ctrl(Cmd)+Shift+K`: Delete line (Edit mode only)
- `Ctrl(Cmd)+Z`: Undo (Edit mode only)
- `Ctrl(Cmd)+Shift+Z` or `Ctrl(Cmd)+Y`: Redo (Edit mode only)

In read-only context (built-in Shader Viewer files), edit-only shortcuts are intentionally ignored.

## Files panel (Workspaces tree) shortcuts

These work on the Workspaces page when the Files panel has focus:

- `F2`: Rename
- `Delete` / `Backspace`: Delete (with confirmation)
- `Ctrl(Cmd)+C`: Copy
- `Ctrl(Cmd)+X`: Cut
- `Ctrl(Cmd)+V`: Paste
- `Ctrl(Cmd)+D`: Duplicate
- `Ctrl(Cmd)+Shift+C`: Copy relative path (copies `Assets/...`)

Tip:

- Drag-and-drop is also supported for moving files/folders.
- Multi-select is supported, but keyboard actions apply to the current primary (anchor) selection.

## Export and sharing

- `Ctrl(Cmd)+Shift+S`: Export depending on the active page
  - Workspaces: ZIP
  - Code: current file
  - Documents: current document (.md)
- Top-right `Copy Link`: copies a URL that reproduces the current view
  - Workspaces links can include a compressed workspace snapshot.

## Zoom

- `Ctrl(Cmd)++`: Zoom in
- `Ctrl(Cmd)+-`: Zoom out
- `Ctrl(Cmd)+0`: Reset zoom
- `Ctrl(Cmd)+Mouse Wheel`: Adjust editor zoom while pointer is over editor

## Right-click menus

### Code editor (definition/reference)

- Right-click on code and use Go to Definition / Find References.
- Context menu actions synchronize the caret to the clicked token before running, so the action matches what you clicked.

### File tabs / file list (file actions)

Right-click a tab or a file entry to access:

- `Copy relative path`
- `Export file`
- `Localize To Workspace` (copy a read-only built-in file into Workspaces)

### Workspaces tree (file/folder actions)

- Right-click entries to create/duplicate/rename/delete, copy paths, cut/paste, and collapse/expand.

## Notes

- Browser/OS global shortcuts can override IDE shortcuts (notably `F12`). Use `Ctrl/Cmd+Enter` or the context menu as an alternative.
