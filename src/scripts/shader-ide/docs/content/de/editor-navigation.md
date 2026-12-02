---
title: Code lesen und zu Definitionen springen
summary: Hover, Gehe zu Definition, Gliederung sowie Link, Einbettung und Export
section: reading
order: 20
updated: 2026-12-03
aliases: [intellisense-basics]
---

Dateien auf der Seite „Shaders“ sind schreibgeschützt, doch alles, was Sie zum Lesen brauchen, funktioniert. Jedes Symbol der Pakete ist vorab indiziert, daher werden Definitionen in anderen Dateien und anderen Paketen sofort gefunden.

## Hover

[![Signatur und Definitionsort beim Hover](/images/ide-help/editor-hover.webp)](/images/ide-help/editor-hover.webp)

Bewegen Sie den Mauszeiger über eine Funktion, ein Struct, ein Makro oder eine Variable, um die Signatur (bzw. den Makrorumpf), die Art sowie Datei und Zeile der Definition zu sehen.

## Gehe zu Definition

- `F12`, `Ctrl(Cmd)`+Klick, `Ctrl(Cmd)+Enter`: zur Definition des Symbols am Cursor springen. Eine Definition in einer anderen Datei öffnet sich in einem neuen Tab.
- `Alt+←` / `Alt+→`: zurück an die Stelle vor dem Sprung und wieder vor. Wie die Pfeil-Schaltflächen in der Werkzeugleiste.

> Wenn der Browser `F12` für seine Entwicklertools verwendet, nutzen Sie `Ctrl(Cmd)+Enter` oder `Ctrl(Cmd)`+Klick.

## Gliederung

Öffnen Sie sie mit der Schaltfläche **Gliederung** in der linken Leiste (auf schmalen Bildschirmen am linken Ende der Editor-Werkzeugleiste). Sie listet die Makros, Structs und Funktionen der aktuellen Datei mit Zeilennummern auf, und das Feld darüber filtert sie nach Namen. Klicken Sie auf einen Eintrag, um zu seiner Zeile zu springen.

## Weitere Editorfunktionen

- `Ctrl(Cmd)+F` Suchen, `Ctrl(Cmd)+G` Gehe zu Zeile, `F1` Befehlsliste.
- `Ctrl(Cmd)+Space`: die Vervollständigungsliste öffnen (praktisch in den Arbeitsbereichen).
- Zoom: `−` / `100%` / `+` rechts in der Statusleiste unter dem Editor, oder `Ctrl(Cmd)`+Mausrad, `Ctrl(Cmd)+=`, `-`, `0`. Der Zoom bewegt sich in festen Stufen von 50 % bis 200 %; die Zahl und `Ctrl(Cmd)+0` stellen den Standard wieder her (100 % auf breiten, 65 % auf schmalen Bildschirmen).
- `#if`-Blöcke, die mit den aktuellen Schlüsselwörtern nicht kompiliert werden, sind abgeblendet. Die Schlüsselwörter wählen Sie unter [Analyzer und Schlüsselwörter](?doc=analyzer-keywords).

## Link kopieren, Einbettung kopieren, Exportieren

Die drei Symbole in der Mitte der Werkzeugleiste.

- **Link kopieren**: kopiert eine Adresse mit der aktuellen Datei und der Cursorzeile. Wer sie öffnet, landet an derselben Stelle.
- **Einbettung kopieren**: kopiert `<iframe>`-Code für eine andere Seite. Er zeigt nur den Codebereich, schreibgeschützt. Wenn Sie vorher mehrere Zeilen markieren, zeigt die Einbettung nur diese Zeilen, und ihre Höhe passt sich an.
- **Exportieren** (`Ctrl(Cmd)+Shift+S`): lädt die aktuelle Datei herunter (in den Dokumenten das aktuelle Dokument als `.md`). Den ganzen Arbeitsbereich als ZIP finden Sie im Menü **⋯** des Arbeitsbereich-Explorers.
