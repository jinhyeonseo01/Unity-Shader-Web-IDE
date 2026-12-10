---
title: Display settings and resets
summary: Inactive code dimming, recent history, resetting settings and data, debug
section: analysis
order: 20
updated: 2026-12-09
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Open it with the **Display settings** button (sliders) on the left rail.

[![Display settings panel](/images/ide-help/display.webp)](/images/ide-help/display.webp)

## Dim inactive code

On by default. Fades the `#if` blocks that the current keywords do not compile and grays out the symbols inside them. Turn it off to see every block in the same colors. Which blocks compile follows the settings in [Analyzer and keywords](?doc=analyzer-keywords). The same switch is at the top of the Analyzer panel.

## Recent history

Saves the tabs you had open and the state of the Workspaces, Graph, Documents and Index pages, and opens them again next time. Saved history that no longer matches the site data (after a deploy changed files, for example) is dropped on its own. **Clear History** clears only this history.

## Reset settings

Returns settings to their defaults group by group. The **Reset** on each row resets that group only; **Reset All** at the top resets all four at once. Workspaces files, recent history and Debug are left alone.

- **Display**: turns dimming of inactive code back on.
- **Keywords**: the shader preset, the rendering environment (platform included) and the keywords you added.
- **Analyzer bridges**: the analyzer context (host and pass) saved for every file. To reset only the current file, use **Reset shader and pass** in the analyzer panel.
- **Layout**: the code zoom (wide and narrow screens each) and the side panel width.

## Workspace data

**Reset Data** deletes every Workspaces file, the analyzer links, the workspace tabs and the edit sessions. It cannot be undone, so export the files you need as a ZIP first.

## Debug — Runtime Trace

For developers. Turned on, it logs what the page and the analysis worker do to the browser console. It applies at once without a reload, and the settings reset leaves it as it is. When you report a problem, a console log makes the cause much easier to find.
