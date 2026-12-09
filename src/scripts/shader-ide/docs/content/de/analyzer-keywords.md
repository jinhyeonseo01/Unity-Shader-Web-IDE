---
title: Analyzer und Schlüsselwörter
summary: Host-Shader und Pass, Rendering-Umgebung, Voreinstellungen und einzelne Schlüsselwörter sowie abgeblendeter Code
section: analysis
order: 10
updated: 2026-12-09
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Ein Unity-Shader wird für jede Kombination von Schlüsselwörtern anders kompiliert. Ob ein Schlüsselwort, das wie `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` deklariert ist, eingeschaltet ist, entscheidet, welche `#if`-Blöcke mitkompiliert werden und welche wegfallen. Die IDE wertet `#if` mit den von Ihnen gewählten Schlüsselwörtern aus und **blendet die Blöcke ab, die nicht kompiliert werden**. Gehe zu Definition und Hover folgen ebenfalls dem eingeschalteten Zweig.

[![#if-Blöcke, die mit den aktuellen Schlüsselwörtern nicht kompiliert werden, sind abgeblendet](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

Diese Schlüsselwörter wählen Sie im **Analyzer**.

## Analyzer öffnen

- Die Schaltfläche **Analyzer** (eine Lupe) in der linken Leiste. Er öffnet sich im Seitenpanel; ein erneuter Klick klappt ihn ein. Auf schmalen Bildschirmen sitzt die Schaltfläche am linken Ende der Editor-Werkzeugleiste, und der Analyzer öffnet sich als Schublade über dem Editor.
- Der Schalter **Inaktiven Code abblenden** oben im Panel ist dieselbe Einstellung wie unter [Anzeigeeinstellungen](?doc=display-settings); so lässt er sich beim Ändern der Schlüsselwörter direkt ein- und ausschalten.

[![Analyzer-Panel](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## Host-.shader und Pass

Ein `.hlsl`-Header kennt seine Schlüsselwörter nicht von selbst: Sie werden vom Shader-Pass deklariert, der ihn einbindet.

- **Host-.shader**: der Shader, der diesen Header verwendet. Anfangs der, in dem der Index den Header analysiert. `LitForwardPass.hlsl` bekommt zum Beispiel `Lit.shader`.
- **Pass**: die Passes dieses Shaders, die diese Datei einbinden, mit Namen und LightMode-Tag. **Automatisch** ist der Pass, den der Index verwendet: zuerst ein Forward-Pass, sonst der mit den wenigsten Dateien (`Automatisch: ForwardLit (UniversalForward)`). Wählen Sie einen anderen Pass, um die Datei stattdessen darin zu analysieren.
- Der blaue Kasten darunter fasst den Kontext zusammen, in dem die Datei gerade analysiert wird.
- Eine `.shader`-Datei hat eigene Passes und braucht daher keinen Host.
- Ein Header, den kein Shader-Pass einbindet, und eine Workspace-Datei werden für sich analysiert und haben keinen Host.

## Rendering-Umgebung

Unter **Rendering-Umgebung** auf dem Tab **Voreinstellungen · Rendering-Umgebung** im Kasten **Makro-Verknüpfung** wählen Sie Einstellungen so wie im Inspector des URP Asset in Unity. Die IDE analysiert mit den URP-Schlüsselwörtern und Plattform-Defines, die diese Einstellungen einschalten.

- **Plattform**: die Grafik-API, für die Sie bauen (D3D11, Vulkan Android, Metal iOS…). Jede Plattform ändert die Defines, die Unity hinzufügt (`SHADER_API_*`, `UNITY_NO_DXT5nm` usw.). Plattformen, die nicht direkt gemessen werden konnten, sind als **abgeleitet** markiert.
- **Umgebungs-Voreinstellung**: **PC Forward+** (das PC_RPAsset der URP-Vorlage), dasselbe Asset mit einem anderen Rendering-Pfad (**PC Forward**, **PC Deferred**, **PC Deferred+**), **Mobile Forward** (Mobile_RPAsset) und **Aus** (keine URP-Schlüsselwörter). Ändern Sie einen Wert darunter, wird sie zu **Benutzerdefiniert**. Annahmen zur Szene, Plattform und die Einstellungen unter Player · Graphics bleiben, wie sie sind.
- **Rendering / Lighting / Shadows / Renderer Features / Other**: Einstellungen des URP Asset und des Renderers: Rendering-Pfad (Forward, Forward+, Deferred, Deferred+), zusätzliche Lichter, Schattenkaskaden, SSAO, Decals und mehr.
- **Player · Graphics**: Engine-Einstellungen, die keine Schlüsselwörter sind, etwa Farbraum und Normal-Map-Kodierung.
- **Annahmen zur Szene**: was die Einstellungen allein nicht festlegen: ob das Hauptlicht Schatten wirft, ob ein Licht ein Cookie hat, der Beleuchtungsmodus für Mixed-Lichter, Nebel und so weiter.

Die Zusammenfassung darunter listet die Schlüsselwörter, die diese Umgebung im Forward-Pass einschaltet. Bewegen Sie den Mauszeiger über ein Schlüsselwort, um zu sehen, welche Einstellungen es eingeschaltet haben. Andere Passes wie GBuffer und DepthNormals werden mit den passenden Schlüsselwörtern analysiert (Deferred schaltet `_RENDER_PASS_ENABLED` zum Beispiel nur im GBuffer-Pass ein).

Schalten Sie ein von der Umgebung bestimmtes Schlüsselwort auf dem Tab **Einzelne Makros** ein oder aus, bleibt es als **Überschreibung** bestehen; die Zusammenfassung listet die überschriebenen Schlüsselwörter. **Überschreibungen entfernen** kehrt zu den Werten der Umgebung zurück. Die Rendering-Umgebung wird in diesem Browser gespeichert und ist Teil des Exports der Makro-Einstellungen.

## Voreinstellungen für Material & Shader

Die Voreinstellung **Material & Shader** oben auf demselben Tab wählt die Schlüsselwörter, die Material und Objekt einschalten. Sie lässt die Rendering-Umgebung unberührt, daher passt jede Voreinstellung zu jeder Umgebungs-Voreinstellung.

| Voreinstellung | Pass | Was sie einschaltet |
|---|---|---|
| None | — | Keine Material-Schlüsselwörter |
| Lit | Lit ForwardLit | GPU Instancing, Normal-, Metallic-, Occlusion- und Emission-Maps |
| ComplexLit | ComplexLit ForwardLit | Lit plus Clear Coat (`_CLEARCOAT`) |
| Terrain Lit | TerrainLit ForwardLit | Lightmaps, Normal- und Mask-Maps, Höhenüberblendung, Terrain-Normalen pro Pixel |
| Lit + Lightmaps | Lit ForwardLit | Lit auf einem Objekt mit Lightmap (`LIGHTMAP_ON`, gerichtete Lightmaps). Für Shadowmask stellen Sie in den Annahmen zur Szene den **Beleuchtungsmodus für Mixed-Lichter** ein |
| Lit + DOTS Instancing | Lit ForwardLit | DOTS Instancing (Entities Graphics) statt GPU Instancing |
| Lit + Motion Vectors | Lit MotionVectors | GPU Instancing, LOD Cross-Fade, vorberechnete Geschwindigkeit |
| Lit + XR Single Pass | Lit ForwardLit | Lit plus XR Single Pass Instanced (`STEREO_INSTANCING_ON`) |
| Unlit | Unlit Unlit | GPU Instancing |
| SimpleLit | SimpleLit ForwardLit | GPU Instancing, Normal-, Specular- und Emission-Maps |
| BakedLit | BakedLit BakedLit | GPU Instancing, Normal-Map, Lightmaps (`LIGHTMAP_ON`, gerichtete Lightmaps) |
| Particles Unlit | ParticlesUnlit ForwardLit | Transparente Oberfläche, weiche Partikel |
| Particles Lit | ParticlesLit ForwardLit | Transparente Oberfläche, Normal-Map, weiche Partikel |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU Instancing, beste Windqualität, Normal-Map, Farbtonvariation |

Andere Konfigurationen sind eine Umgebungs-Voreinstellung plus eine Einstellung: Deferred und Deferred+ sind Umgebungs-Voreinstellungen, Decals stehen unter **Renderer Features**, die Rotation von Reflection Probes unter **Other**, Adaptive Probe Volumes unter **Lighting**, und ein Licht mit Cookie ist eine Annahme zur Szene.

Ändern Sie nach der Wahl einer Voreinstellung ein Schlüsselwort, wird ihr Name zu **Benutzerdefiniert**. **Makro-Einstellungen exportieren** und **Makro-Einstellungen importieren** (oben im Kasten **Makro-Verknüpfung**) speichern die aktuelle Schlüsselwort-Kombination und die Rendering-Umgebung (Plattform, Einstellungen, Annahmen zur Szene, Überschreibungen) in einer Datei und laden sie wieder. Beim Import einer älteren Datei ohne Umgebung bleibt die aktuelle Umgebung erhalten; Schlüsselwörter, die davon abweichen, werden zu Überschreibungen.

## Einzelne Schlüsselwörter

[![Liste der einzelnen Makros](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

Der Tab **Einzelne Makros** schaltet Schlüsselwörter einzeln ein und aus. Klicken Sie auf eine Zeile, um sie umzuschalten; mit dem Mauszeiger darüber sehen Sie ihre Beschreibung. Das Suchfeld oben bleibt beim Scrollen der Liste an seinem Platz.

- Klicken Sie auf einen Abschnittstitel, um ihn ein- oder auszuklappen; die Zahl daneben zählt seine Einträge. Anfangs ist nur **Aktueller Shader-Kontext** aufgeklappt, und eine Suche klappt die Abschnitte mit Treffern auf.
- **Aktueller Shader-Kontext** listet Schlüsselwörter nach `#pragma`-Zeile (Schlüsselwortgruppe). Eine Gruppe mit einem Schlüsselwort (`multi_compile _ _FOG`) ist ein Schalter; eine Gruppe mit mehreren ist eine Liste zur Auswahl eines Eintrags (**Aus** oder **Keine** schaltet die ganze Gruppe aus). Bewegen Sie den Mauszeiger über eine Gruppe, um zu sehen, wo sie deklariert ist. Unter einem Schlüsselwort, das die Rendering-Umgebung eingeschaltet hat, steht **Eingeschaltet durch** (die Einstellungen, Annahmen zur Szene oder die Plattform, die es eingeschaltet haben).

| Abschnitt | Inhalt |
|---|---|
| Aktueller Shader-Kontext | Alle Schlüsselwörter, die die Passes, in denen diese Datei analysiert wird, mit `#pragma` deklarieren. Schlüsselwörter, die auch in einem Abschnitt weiter unten stehen, nennen diesen |
| URP Asset / Renderer | Haupt- und zusätzliche Lichter, Schatten und weiche Schatten, Light Layers und Cookies, der Rendering-Pfad (Cluster Light Loop, Native Render Pass, G-Buffer-Normalen), Rendering Layers, LOD Cross-Fade, Alpha-Ausgabe |
| GI / Probes | Probe Volumes, SH-Auswertung, Überblendung, Box Projection und Atlas von Reflection Probes, bikubisches Lightmap-Sampling, Shadowmask- und Subtractive-Mischung |
| Renderer Features | Schlüsselwörter, die ein Renderer Feature einschaltet: Screen-Space Ambient Occlusion und Irradiance, Screen-Space-Schatten, DBuffer-Decals, Screen-Space-Reflexionen |
| Objekt-/Engine-Zustand | Schlüsselwörter, die die Engine pro Draw setzt: Lightmaps am Objekt, Instancing, Nebelmodus, XR-Stereo, der Schatten-Pass für Punktlichter, Debug-Ansichten |
| Material | Schlüsselwörter, die der Material-Inspector setzt (Lit, SimpleLit, ComplexLit, Terrain, Particles), etwa `_NORMALMAP` und `_EMISSION` |
| Shader Graph | Defines, die Shader Graph in die erzeugten Shader schreibt: `SHADERGRAPH_PREVIEW` (alle Vorschauen im Graph-Editor) und `SHADERGRAPH_PREVIEW_MAIN` (die Hauptvorschau). Schalten Sie sie ein, um eine Custom-Function-Datei so zu lesen, wie eine Vorschau sie kompiliert. Wie die Unity-Einstellungen sind sie auch ohne Deklaration definiert |
| Unity Player Settings | Defines, die Unity aus den Player Settings setzt, keine Schlüsselwörter (Farbraum, Lightmap- und Normal-Map-Kodierung, Shader-Präzision, Virtual Texturing, Vulkan Pre-Transform). Eingeschaltet sind sie auch ohne Deklaration als 1 definiert |
| Post-Processing | Schlüsselwörter der Passes für Post-Processing, Final Blit, HDR-Ausgabe, Upscaling und Lens Flare |
| 2D / Natur / Hilfsmittel | Schlüsselwörter für 2D-Lichter und Sprites, SpeedTree, Deferred Lighting, SSAO, Screen-Space-Reflexionen sowie Copy- und Blit-Passes |
| Gespeicherte benutzerdefinierte | Namen, die in den Listen fehlen und die Sie selbst hinzugefügt haben (**Makro hinzufügen**). In diesem Browser gespeichert |

> In einer Gruppe (`multi_compile _ A B C`) ist immer nur ein Schlüsselwort eingeschaltet. Die Liste „Aktueller Shader-Kontext“ hält sich an diese Regel. Schalten Sie in den Abschnitten darunter mehrere Schlüsselwörter derselben Gruppe ein, entsteht eine Kombination, die Unity nie kompiliert.

## Zurücksetzen

- **Brücke zurücksetzen** im Analyzer: setzt Host und Pass der aktuellen Datei auf automatisch zurück.
- Nur die überschriebenen Schlüsselwörter auf die Werte der Umgebung: **Überschreibungen entfernen** unter **Rendering-Umgebung** auf dem Tab **Voreinstellungen · Rendering-Umgebung**.
- Alles, einschließlich Schlüsselwörtern, Voreinstellungen und Rendering-Umgebung, auf den Anfangszustand: **Alles zurücksetzen** in den [Anzeigeeinstellungen](?doc=display-settings).
