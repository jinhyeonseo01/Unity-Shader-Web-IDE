---
title: Ajustes de visualización y restablecimientos
summary: Atenuación del código inactivo, historial reciente, restablecer ajustes y datos, depuración
section: analysis
order: 20
updated: 2026-12-09
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Ábrelos con el botón **Ajustes de visualización** (deslizadores) de la barra izquierda.

[![Panel de ajustes de visualización](/images/ide-help/display.webp)](/images/ide-help/display.webp)

## Atenuar código inactivo

Activado por defecto. Atenúa los bloques `#if` que las palabras clave actuales no compilan y pone en gris los símbolos que contienen. Desactívalo para ver todos los bloques con los mismos colores. Qué bloques se compilan depende de los ajustes de [Analizador y palabras clave](?doc=analyzer-keywords). El mismo interruptor está en la parte superior del panel Analizador.

## Historial reciente

Guarda las pestañas que tenías abiertas y el estado de las páginas Espacios de trabajo, Grafo, Documentos e Índice, y las vuelve a abrir la próxima vez. El historial guardado que ya no coincide con los datos del sitio (por ejemplo, después de una publicación que cambió archivos) se descarta solo. **Borrar historial** borra solo este historial.

## Restablecer ajustes

Restablece los valores predeterminados por grupo. El botón **Restablecer** de cada fila solo afecta a ese grupo; **Restablecer todo**, arriba, restablece los cuatro a la vez. No toca los archivos de los espacios de trabajo, el historial reciente ni la depuración.

- **Visualización**: vuelve a activar la atenuación del código inactivo.
- **Palabras clave**: el preajuste de shader, el entorno de renderizado (plataforma incluida) y las palabras clave que añadiste.
- **Puentes del analizador**: el contexto del analizador (anfitrión y pase) guardado para cada archivo. Para restablecer solo el archivo actual, usa **Restablecer shader y pase** en el panel del analizador.
- **Diseño**: el zoom del código (pantallas anchas y estrechas, cada una) y el ancho del panel lateral.

## Datos de espacios de trabajo

**Restablecer datos** elimina todos los archivos de los espacios de trabajo, los vínculos del analizador, las pestañas de los espacios de trabajo y las sesiones de edición. No se puede deshacer, así que antes exporta como ZIP los archivos que necesites.

## Depuración — Seguimiento en tiempo de ejecución

Para desarrolladores. Al activarlo, registra en la consola del navegador lo que hacen la página y el worker de análisis. Se aplica al momento sin recargar, y Restablecer ajustes no lo cambia. Si informas de un problema, un registro de la consola facilita mucho encontrar la causa.
