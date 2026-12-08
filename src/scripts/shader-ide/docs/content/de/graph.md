---
title: Graph — Include-Beziehungen
summary: Die Include-Beziehungen rund um eine Datei aufklappen
section: reading
order: 40
updated: 2026-12-08
---

Der **Graph** zeichnet die `#include`-Beziehungen rund um eine Datei (die Wurzel) als Knoten und Linien. Damit sehen Sie, welche Header ein Shader einbindet, oder umgekehrt, wer einen Header verwendet.

[![Graph mit Lit.shader als Wurzel und die Graph-Steuerung](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Die Wurzel wählen

- Klicken Sie links im Dateibereich auf eine Datei, und sie wird zur Wurzel. Dateien des Arbeitsbereichs stehen ganz oben unter `Assets`.
- Oder suchen Sie mit **Dateisuche** oben links nach einem Pfad (Tabs Alle, Shader, HLSL und Compute).
- Ein Doppelklick auf einen Knoten macht ihn zur neuen Wurzel; seine Zielscheiben-Schaltfläche tut dasselbe. Die Schaltflächen `‹` `›` oben rechts gehen durch die besuchten Wurzeln.

## Ansicht bewegen

- Ziehen Sie eine leere Stelle, um die Ansicht zu verschieben; zoomen Sie mit dem Mausrad oder dem Trackpad.
- Schaltflächen unten rechts: `−` `+` verkleinern und vergrößern, der Prozentwert in der Mitte führt zurück zu 100 %, die Einpassen-Schaltfläche zeigt den ganzen Graphen und die Zielscheibe zentriert die Wurzel. Ein Doppelklick auf eine leere Stelle passt ebenfalls den ganzen Graphen ein.
- Wenn Sie Wurzel oder Richtung wechseln, wird der ganze Graph gezeigt, sofern er in lesbarer Größe passt; sonst wird die Wurzel zentriert.
- Weit herausgezoomt zeigt ein Knoten nur noch seinen Dateinamen, groß.
- Das Band unten links sagt, was Sie sehen: die Wurzel, die Richtung die Tiefe und die Zahl der Dateien.

## Knoten

- Ein Knoten zeigt seine Art (SHADER, HLSL…), den Dateinamen und den Paketpfad. Ein Klick auf einen Knoten hält ihn und seine Linien hervorgehoben; ein Klick auf eine leere Stelle löst das.
- Die Pfeil-Schaltfläche öffnet die Datei auf der Shaders-Seite. Die Papierkorb-Schaltfläche nimmt den Knoten vorübergehend aus dem Graphen (die Wurzel kann nicht entfernt werden).
- Dateien des Arbeitsbereichs (`Assets/…`) stehen ebenfalls im Graphen: Knoten mit grün gestricheltem Rand, deren Includes nach denselben Regeln aufgelöst werden wie in der Analyse des Editors. Ihre Pfeil-Schaltfläche öffnet die Datei auf der Workspaces-Seite.
- `x2` oder `x6` auf einer Linie bedeutet, dass dasselbe Include mehrmals vorkommt.

## Graph-Steuerung

Öffnen Sie das Panel mit der Schaltfläche **Graph-Steuerung** oben rechts; `Esc` schließt es.

- **Bindet ein**: zu den Dateien hin ausklappen, die die Wurzel einbindet. **Eingebunden von**: zu den Dateien hin ausklappen, die die Wurzel einbinden.
- **Alle Include-Kanten**: zeichnet auch die Includes außerhalb des Baums in Orange (Linien zu einer Datei, die an mehreren Stellen eingebunden wird).
- **Tiefe**: wie viele Stufen ausgeklappt werden. Wird der Graph zu groß, senken Sie sie auf 1 oder 2. Graphen über 1000 Knoten werden abgeschnitten.
- **Legende**: was Wurzel, Dateiarten und Linienfarben bedeuten.
- **Erweitert: Anordnung und Bewegung** (anfangs eingeklappt): Zentrum, Abstoßung, Verbindung, Radial und Verbindungsabstand der Layout-Simulation sowie FPS. Die Aktualisieren-Schaltfläche setzt Anordnung und Einstellungen zurück.
