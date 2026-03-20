---
title: IntelliSense Direct Links and Macros
summary: How Direct HLSL Link and Direct Macro Link supplement the analyzer context when host and pass selection are not enough.
section: intellisense
order: 23
---

# IntelliSense Analyzer: Direct Links and Macro Context

[Back to Detailed Settings Index](?doc=intellisense-detailed-settings)

This page explains the lower part of the **Analyzer** tab, where you can supplement the host bridge with extra files and external macro context.

[![Analyzer tab direct links](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)](/images/ide-help/intellisense/intellisense-analyzer-direct-links.webp)

The lower analyzer block contains `Direct HLSL Link` and the preset-first entry point for `Direct Macro Link`.

## Direct HLSL Link

`Direct HLSL Link` is a supplemental panel for cases where host/pass inference alone is not enough. It lets you attach **extra reachable HLSL-family files manually**.

It is useful when:

- the host shader is correct, but you still want to attach a specific helper include more strongly
- the current file is shared by multiple hosts and the auto bridge is not enough for the result you want
- you want to experiment by adding a few extra HLSL files and observing how hover or `F12` changes

Important difference:

- Direct HLSL Link acts as an **extra reachable-file supplement**
- it does not create ancestor prefix visibility in the same way a host bridge does

In other words, it supplements missing context. It does not replace the actual include ancestry of the current file.

## Direct Macro Link

Direct Macro Link manages the **externally injected macro set** used by the current analyzer bridge context.

This area is split into two subtabs.

[![Direct Macro Link - Presets](/images/ide-help/intellisense/intellisense-macro-presets.webp)](/images/ide-help/intellisense/intellisense-macro-presets.webp)

The Presets tab quickly applies representative URP and engine macro bundles.

[![Direct Macro Link - Individual Macros](/images/ide-help/intellisense/intellisense-macro-individual.webp)](/images/ide-help/intellisense/intellisense-macro-individual.webp)

The Individual Macros tab exposes a saved custom panel above the searchable grouped toggles.

### Presets tab

Presets apply a named external-macro bundle in one step.

The visible order is:

- `None`
- `Custom`
- `Lit`
- extended presets such as `ComplexLit`, `Terrain Lit`, and `Lit + Lightmaps`

The default selection is `Lit`. That means the common URP Lit-style macro context is already used as the initial baseline together with the host bridge.

Meaning of each state:

- `None`
  - use the minimum context without external macro correction
- `Custom`
  - the user has manually changed the macro set
- `Lit` and similar presets
  - apply representative macro bundles that are usually injected externally by URP renderer or shader-keyword systems

### Individual Macros tab

[![Direct Macro Link - Individual Macros expanded](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)](/images/ide-help/intellisense/intellisense-macro-individual-expanded.webp)

This expanded view shows the saved custom entry area above the searchable grouped macro families in one screen.

- `Current Context`
- `URP Lighting`
- `GI Probe`
- `Material Surface`
- `Engine Platform`
- `Saved Custom`

This tab lets you:

- toggle built-in macros by group
- add your own macro tokens directly
- delete saved custom macros

The key point is that Direct Macro Link is not for `#define` values written inside the current file. It is for tokens that the IDE should treat as **externally injected by the engine, renderer, or shader-keyword system**.

Examples:

- `INSTANCING_ON`
- `_MAIN_LIGHT_SHADOWS`
- `_ADDITIONAL_LIGHTS`
- `_REFLECTION_PROBE_ATLAS`

## What does the `Lit` preset represent?

The default `Lit` preset is meant to be a baseline for **common URP Lit external context**.

It tries to reflect the kinds of conditions typically enabled around URP Lit shader variants:

- lighting and shadow keywords
- reflection probe, GI, and lightmap keywords
- instancing, stereo, and platform keywords
- material-surface feature keywords frequently used by Lit shaders

So `Lit` does not mean the macros defined inside this file. It means a representative **externally supplied URP Lit context**.

## Related pages

- [Analyzer: Host Shader and Pass Selection](?doc=intellisense-analyzer-host-pass)
- [General Tab: Accuracy and Dimming](?doc=intellisense-general-tab)
- [General Tab: Cache and Reset Actions](?doc=intellisense-cache-and-reset)
