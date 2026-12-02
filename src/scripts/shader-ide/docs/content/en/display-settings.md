---
title: Display settings and resets
summary: Inactive code dimming, recent history, resetting settings and data, debug
section: analysis
order: 20
updated: 2026-12-01
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Open it with the **Display settings** button (sliders) on the left rail, or from **Detailed Settings** → the **General** tab.

[![Display settings panel](/images/ide-help/en/display.webp)](/images/ide-help/en/display.webp)

## Dim inactive code

On by default. Fades the `#if` blocks that the current keywords do not compile and grays out the symbols inside them. Turn it off to see every block in the same colors. Which blocks compile follows the settings in [Analyzer and keywords](?doc=analyzer-keywords).

## Recent history

Saves the tabs you had open and the state of the Workspaces, Graph, Documents and Index pages, and opens them again next time. Saved history that no longer matches the site data (after a deploy changed files, for example) is dropped on its own. **Clear History** clears only this history.

## Reset Settings

Puts the display options, the analyzer context (host and pass) of the current file, the preset and keyword choices, and the rendering environment (platform included) back to their defaults. It does not touch Workspaces files.

## Workspace data

**Reset Data** deletes every Workspaces file, the analyzer links, the workspace tabs and the edit sessions. It cannot be undone, so export the files you need as a ZIP first.

## Debug — Runtime Trace

For developers. Turned on, it logs what the page and the analysis worker do to the browser console. It applies at once without a reload, and Reset Settings leaves it as it is. When you report a problem, a console log makes the cause much easier to find.
