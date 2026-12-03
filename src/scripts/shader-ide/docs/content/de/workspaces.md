---
title: Arbeitsbereiche
summary: Shader in einem virtuellen Assets-Ordner im Browser schreiben und ändern
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

**Arbeitsbereiche** geben Ihnen einen virtuellen Ordner `Assets/` im Browser, in dem Sie Shader schreiben können. Binden Sie die Paket-Shader ein, und Gehe zu Definition, Hover, Vervollständigung und Schlüsselwort-Analyse funktionieren wie auf der Seite „Shaders“. Ein echtes Unity-Projekt wird nicht berührt.

[![Einen Shader in einem Arbeitsbereich bearbeiten](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## Loslegen

1. Öffnen Sie **Arbeitsbereiche** im Hauptmenü.
2. Verwenden Sie **Neue Datei** und **Neuer Ordner** im Kopf des Dateien-Panels oder einen Rechtsklick auf einen Ordner. Geben Sie den Namen direkt im Baum ein und drücken Sie `Enter`; `Esc` bricht ab.
3. Steht der Modus in der Werkzeugleiste auf **Bearbeiten**, können Sie die Datei sofort ändern. **Ansicht** macht sie schreibgeschützt.
4. Änderungen werden beim Tippen im Browser gespeichert. `Ctrl(Cmd)+S` speichert den aktuellen Zustand sofort.

## Mehrere Arbeitsbereiche

Der Name des Arbeitsbereichs rechts in der Zeile `Assets` öffnet das Arbeitsbereichsmenü: Wählen Sie einen Arbeitsbereich, um zu ihm zu wechseln (der geöffnete ist abgehakt), oder legen Sie einen an, benennen Sie ihn um oder löschen Sie ihn. Mindestens ein Arbeitsbereich bleibt immer bestehen.

## Dateivorlagen

| Vorlage | Beginnt mit |
|---|---|
| `.shader` (URP Unlit) | Der Standard für `.shader`. Ein unbeleuchteter Shader nach dem Vorbild von URP Unlit.shader: Textur, Farbe, Alpha Clip, Nebel sowie DepthOnly- und DepthNormalsOnly-Passes |
| `.shader` (URP Simple Lit, Blinn-Phong) | Ein beleuchteter Shader mit Schatten, zusätzlichen Lichtern und Probe-GI, dazu ShadowCaster-, DepthOnly-, DepthNormalsOnly- und Meta-Passes |
| `.shader` (uGUI Image / Canvas UI) | Ein UI-Shader, der den Mask-Stencil, `UNITY_UI_CLIP_RECT` und `UNITY_UI_ALPHACLIP` behandelt |
| `.shader` (URP Fullscreen Blit / PostFX) | Ein Vollbildeffekt auf Basis von `Blit.hlsl` aus Core (`Vert`, `_BlitTexture`) |
| `.shader` (URP Particles Unlit) | Ein vollständig in der Datei ausgeschriebener Partikel-Shader: Vertexfarbe, Blend-Modus, Nebel und weiche Partikel |
| `.urtshader` (Unified RT wrapper) | Ein Einstiegspunkt für Unified Ray Tracing und ein danebenliegendes eingebundenes `.hlsl` |
| `.hlsl` (URP helper include) | Eine Hilfsfunktion für das Hauptlicht mit `Core.hlsl` und `Lighting.hlsl` |
| `.hlsl` (Shader Graph Custom Function) | Eine Custom Function für Shader Graph im File-Modus (`_float` und `_half`) |
| `.hlsli` / `.cginc` | Ein gemeinsam genutzter Helfer mit Include Guard |
| `.compute` (RWTexture kernel) | Ein Beispiel-Kernel `CSMain` |
| `.txt` | Eine leere Datei |

Speichern können Sie Dateien vom Typ `.shader`, `.urtshader`, `.hlsl`, `.hlsli`, `.cginc`, `.compute` und `.txt`; ein Name ohne eine dieser Endungen erhält `.hlsl`. **Neue Datei** beginnt mit der Standardvorlage der eingegebenen Endung. **Neu aus Vorlage** im Kontextmenü beginnt mit einer beliebigen Vorlage von oben, deren Dateiname zum Ändern markiert ist.

## Mit dem Dateibaum arbeiten

Mit dem Fokus im Dateien-Panel:

- `F2` benennt direkt im Baum um (der Name ohne Endung ist markiert), `Delete` oder `Backspace` löscht (nach einer Bestätigung).
- `Ctrl(Cmd)+C` / `X` / `V` kopieren, ausschneiden und einfügen; `Ctrl(Cmd)+D` dupliziert.
- `Ctrl(Cmd)+Shift+C` kopiert den relativen Pfad (`Assets/...`).
- Per Drag & Drop verschieben. Das Kontextmenü enthält Neue Datei, Neu aus Vorlage, Neuer Ordner, Ausschneiden, Kopieren, Einfügen, Duplizieren, Relativen Pfad kopieren, Umbenennen, Löschen, Alle einklappen und Alle ausklappen.
- `Ctrl(Cmd)` und `Shift` wählen mehrere Einträge aus. Tastenkürzel und Menübefehle gelten für den zuletzt ausgewählten.

Die Wurzel `Assets` lässt sich weder umbenennen noch löschen.

## Eine Paketdatei ändern — In Arbeitsbereich kopieren

Dateien auf der Seite „Shaders“ sind schreibgeschützt. Rechtsklick auf einen Tab oder eine Datei in der Liste → **In Arbeitsbereich kopieren** kopiert sie nach `Assets/Localized/...` und wechselt zu den Arbeitsbereichen. Aus `<URP>/Shaders/Lit.shader` wird zum Beispiel `Assets/Localized/URP/Shaders/Lit.shader`. Das Original bleibt unverändert, und Sie experimentieren mit der Kopie.

## Include-Pfade

- Binden Sie Paketdateien mit demselben Pfad wie in Unity ein: `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`.
- Zwischen Dateien des Arbeitsbereichs verwenden Sie einen relativen Pfad (`#include "ToonLighting.hlsl"`, `"../Common.hlsl"`) oder einen Pfad `Assets/...`. **Relativen Pfad kopieren** im Baum liefert den genauen Pfad.

## ZIP exportieren und laden

- **ZIP exportieren** (Menü **⋯** des Explorers): lädt den ganzen Arbeitsbereich als ZIP herunter. Die Pfade im ZIP lassen `Assets/` weg.
- **ZIP laden** (Menü **⋯** des Explorers): Wählen Sie ein ZIP und dann die Dateitypen für den Import. Dateien am selben Pfad werden überschrieben.

## Per Link oder Einbettung teilen

In den Arbeitsbereichen komprimieren **Link kopieren** und **Einbettung kopieren** die Dateien des Arbeitsbereichs in die Adresse, sodass jeder, der sie öffnet, dieselben Dateien erhält. Eine Einbettung ist standardmäßig schreibgeschützt; hängen Sie `embedMode=editable` an die Adresse an, um die Einbettung eines Arbeitsbereichs bearbeitbar zu machen. Ein großer Arbeitsbereich ergibt eine lange Adresse, die Chat-Apps abschneiden können; schicken Sie dann besser ein ZIP.
