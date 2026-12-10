---
title: Anzeigeeinstellungen und Zurücksetzen
summary: Abblenden von inaktivem Code, Verlauf, Einstellungen und Daten zurücksetzen, Debug
section: analysis
order: 20
updated: 2026-12-09
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Öffnen Sie sie mit der Schaltfläche **Anzeigeeinstellungen** (Schieberegler) in der linken Leiste.

[![Panel der Anzeigeeinstellungen](/images/ide-help/display.webp)](/images/ide-help/display.webp)

## Inaktiven Code abblenden

Standardmäßig eingeschaltet. Blendet die `#if`-Blöcke ab, die mit den aktuellen Schlüsselwörtern nicht kompiliert werden, und graut die Symbole darin aus. Schalten Sie es aus, um alle Blöcke in denselben Farben zu sehen. Welche Blöcke kompiliert werden, folgt den Einstellungen unter [Analyzer und Schlüsselwörter](?doc=analyzer-keywords). Derselbe Schalter steht oben im Analyzer-Panel.

## Verlauf

Speichert die geöffneten Tabs und den Zustand der Seiten Arbeitsbereiche, Graph, Dokumente und Index und öffnet sie beim nächsten Mal wieder. Ein gespeicherter Verlauf, der nicht mehr zu den Websitedaten passt (etwa nachdem eine Veröffentlichung Dateien geändert hat), wird von selbst verworfen. **Verlauf löschen** löscht nur diesen Verlauf.

## Einstellungen zurücksetzen

Setzt die Standardwerte gruppenweise zurück. **Zurücksetzen** in einer Zeile betrifft nur diese Gruppe, **Alles zurücksetzen** oben alle vier auf einmal. Dateien der Arbeitsbereiche, der Verlauf und Debug bleiben unberührt.

- **Anzeige**: schaltet das Abblenden von inaktivem Code wieder ein.
- **Schlüsselwörter**: Shader-Voreinstellung, Rendering-Umgebung (einschließlich Plattform) und selbst hinzugefügte Schlüsselwörter.
- **Analyzer-Brücken**: der für jede Datei gespeicherte Analyzer-Kontext (Host und Pass). Um nur die aktuelle Datei zurückzusetzen, nutzen Sie **Shader und Pass zurücksetzen** im Analyzer-Panel.
- **Layout**: der Code-Zoom (breite und schmale Bildschirme jeweils) und die Breite der Seitenleiste.

## Arbeitsbereichsdaten

**Daten zurücksetzen** löscht alle Dateien der Arbeitsbereiche, die Analyzer-Verknüpfungen, die Tabs der Arbeitsbereiche und die Bearbeitungssitzungen. Das lässt sich nicht rückgängig machen; exportieren Sie benötigte Dateien vorher als ZIP.

## Debug — Laufzeitverfolgung

Für Entwickler. Eingeschaltet protokolliert sie in der Browserkonsole, was die Seite und der Analyse-Worker tun. Sie wirkt sofort ohne Neuladen, und „Einstellungen zurücksetzen“ lässt sie unverändert. Wenn Sie ein Problem melden, hilft ein Konsolenprotokoll sehr, die Ursache zu finden.
