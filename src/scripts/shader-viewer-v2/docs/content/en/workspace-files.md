# Virtual Workspace Guide

Workspaces is a safe browser-based area for shader editing experiments.

## Core Model

- Root folder is always `Assets`.
- It is separate from built-in read-only viewer files.
- Your state is kept in session so you can continue work in the same browser session.

## Quick Start

1. Open **Workspaces** from the top navigation.
2. Create folders/files from the Files panel actions.
3. Ensure mode is `Edit` before modifying content.
4. Export ZIP or share link when you need to persist/share results.

## File and Folder Operations

- Create: Files panel action buttons
- Rename: `F2` or context menu
- Move: drag-and-drop or cut/paste
- Duplicate: `Ctrl/Cmd + D`
- Delete: `Delete` key or context menu
- Copy relative path: `Ctrl/Cmd + Shift + C`

## Editing Built-in Files

- Built-in files in Shader Viewer are read-only.
- Use `Localize To Workspace` from context menu to copy a file into Workspaces.
- Edit the localized file version inside the virtual tree.

## include and Symbol Behavior

- Relative includes between workspace files are resolved.
- Built-in project symbols are still available for IntelliSense.
- Keeping include paths consistent improves completion/definition accuracy.

## ZIP Import/Export

- `Export ZIP`: exports current workspace structure as-is
- `Load ZIP`: imports supported extensions only
- After import, file tree/tabs/IntelliSense context refresh automatically

## Share Links

- Share can include compressed workspace payload.
- Recipients can open the link to reproduce the same workspace and entry location.

## Notes

- Very large workspaces may hit browser memory/storage limits.
- If browser storage is cleared, session data can be lost. Export ZIP for important states.
