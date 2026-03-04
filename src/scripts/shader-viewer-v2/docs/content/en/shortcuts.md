# Core Shortcuts

Shortcuts follow VS Code-style defaults where possible.  
`Ctrl(Cmd)` means `Ctrl` on Windows/Linux and `Cmd` on macOS.

## Symbol Navigation

- `F12`: Go to definition
- `F2`: Go to definition (secondary mapping)
- `Ctrl(Cmd)+Enter`: Go to definition
- `Shift+F12`: Find references
- `Alt+F12`: Peek definition
- `Alt+Left`: Back
- `Alt+Right`: Forward
- `Ctrl(Cmd)+Click`: Go to definition by mouse

## IntelliSense and Search

- `Ctrl(Cmd)+Space`: Trigger completion
- `Ctrl(Cmd)+F`: Find
- `Ctrl(Cmd)+H`: Replace
- `Ctrl(Cmd)+G`: Go to line
- `F1`: Command palette
- `Ctrl(Cmd)+Shift+P`: Command palette
- `Ctrl(Cmd)+P`: Focus file-search input

## Tabs and Session

- `Ctrl(Cmd)+W`: Close current tab
- `Ctrl(Cmd)+S`: Save session/update flush
- `Ctrl(Cmd)+Shift+S`: Export
  - Shader Viewer route: export current file
  - Workspaces route: export workspace ZIP

## Editing (mainly in Workspaces Edit mode)

- `Ctrl(Cmd)+Z`: Undo
- `Ctrl(Cmd)+Shift+Z` or `Ctrl(Cmd)+Y`: Redo
- `Ctrl(Cmd)+/`: Toggle line comment
- `Alt+Up / Alt+Down`: Move line
- `Alt+Shift+Up / Alt+Shift+Down`: Copy line
- `Ctrl(Cmd)+Shift+K`: Delete line

In read-only context, edit-only shortcuts are intentionally ignored.

## Zoom

- `Ctrl(Cmd)++`: Zoom in
- `Ctrl(Cmd)+-`: Zoom out
- `Ctrl(Cmd)+0`: Reset zoom
- `Ctrl(Cmd)+Mouse Wheel`: Adjust editor zoom while pointer is over editor

## Workspace Tree Actions (when file panel is focused)

- `F2`: Rename
- `Delete` / `Backspace`: Delete
- `Ctrl(Cmd)+C`: Copy
- `Ctrl(Cmd)+X`: Cut
- `Ctrl(Cmd)+V`: Paste
- `Ctrl(Cmd)+D`: Duplicate
- `Ctrl(Cmd)+Shift+C`: Copy relative path

## Notes

- Browser/OS global shortcuts can override IDE shortcuts.
- Right-click context menu actions synchronize caret to clicked token before running definition/reference actions.
