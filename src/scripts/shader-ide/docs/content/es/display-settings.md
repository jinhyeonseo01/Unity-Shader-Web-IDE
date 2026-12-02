---
title: Ajustes de visualización y restablecimientos
summary: Atenuación del código inactivo, historial reciente, restablecer ajustes y datos, depuración
section: analysis
order: 20
updated: 2026-12-03
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Ábrelos con el botón **Ajustes de visualización** (deslizadores) de la barra izquierda.

[![Panel de ajustes de visualización](/images/ide-help/display.webp)](/images/ide-help/display.webp)

## Atenuar código inactivo

Activado por defecto. Atenúa los bloques `#if` que las palabras clave actuales no compilan y pone en gris los símbolos que contienen. Desactívalo para ver todos los bloques con los mismos colores. Qué bloques se compilan depende de los ajustes de [Analizador y palabras clave](?doc=analyzer-keywords).

## Historial reciente

Guarda las pestañas que tenías abiertas y el estado de las páginas Espacios de trabajo, Grafo, Documentos e Índice, y las vuelve a abrir la próxima vez. El historial guardado que ya no coincide con los datos del sitio (por ejemplo, después de una publicación que cambió archivos) se descarta solo. **Borrar historial** borra solo este historial.

## Restablecer ajustes

Devuelve a sus valores predeterminados las opciones de visualización, el contexto del analizador (anfitrión y pase) del archivo actual, la elección de preajuste y palabras clave, y el entorno de renderizado (plataforma incluida). No toca los archivos de los espacios de trabajo.

## Datos de espacios de trabajo

**Restablecer datos** elimina todos los archivos de los espacios de trabajo, los vínculos del analizador, las pestañas de los espacios de trabajo y las sesiones de edición. No se puede deshacer, así que antes exporta como ZIP los archivos que necesites.

## Depuración — Seguimiento en tiempo de ejecución

Para desarrolladores. Al activarlo, registra en la consola del navegador lo que hacen la página y el worker de análisis. Se aplica al momento sin recargar, y Restablecer ajustes no lo cambia. Si informas de un problema, un registro de la consola facilita mucho encontrar la causa.
