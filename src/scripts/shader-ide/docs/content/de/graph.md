---
title: Graph — Include-Beziehungen
summary: Die Include-Beziehungen rund um eine Datei aufklappen
section: reading
order: 40
updated: 2026-12-03
---

Der **Graph** zeichnet die `#include`-Beziehungen rund um eine Datei (die Wurzel) als Knoten und Linien. Damit sehen Sie, welche Header ein Shader einbindet, oder umgekehrt, wer einen Header verwendet.

[![Graph mit Lit.shader als Wurzel und die Graph-Steuerung](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Wurzel wählen

- Klicken Sie im Dateien-Panel links auf eine Datei, und sie wird zur Wurzel.
- Oder suchen Sie einen Pfad über die **Dateisuche** oben links (Tabs Alle, Shader, HLSL und Compute).
- Die Zielscheiben-Schaltfläche eines Knotens macht diesen Knoten zur neuen Wurzel. Die Schaltflächen `‹` `›` oben rechts blättern durch die besuchten Wurzeln.

## Knoten

- Ein Knoten zeigt seine Art (SHADER, HLSL…), den Dateinamen und den Paketpfad. Der Wurzelknoten hat eine eigene Farbe.
- Die Pfeil-Schaltfläche öffnet die Datei auf der Seite „Shaders“. Die Papierkorb-Schaltfläche entfernt den Knoten vorerst aus dem Graphen (die Wurzel lässt sich nicht entfernen).
- `x2` oder `x6` an einer Linie bedeutet, dass dasselbe Include mehrfach vorkommt.

## Graph-Steuerung

Öffnen Sie das Panel mit der Schaltfläche **Graph-Steuerung** oben rechts.

- **Downstream**: zu den Dateien aufklappen, die die Wurzel einbindet. **Upstream**: zu den Dateien aufklappen, die die Wurzel einbinden.
- **Referenzen**: zusätzlich die übrigen Include-Linien zwischen den aufgeklappten Knoten zeichnen.
- **Tiefe**: wie viele Stufen aufgeklappt werden. Wird der Graph zu groß, senken Sie sie auf 1 oder 2. Graphen mit mehr als 1000 Knoten werden abgeschnitten.
- **Layout** (Zentrum, Abstoßung, Verbindung, Radial, Verb.-Abstand) und **FPS** stellen die Layout-Simulation ein. Die Aktualisieren-Schaltfläche setzt Layout und Einstellungen zurück.

Zoomen Sie mit dem Mausrad und ziehen Sie eine freie Stelle, um die Ansicht zu verschieben.
