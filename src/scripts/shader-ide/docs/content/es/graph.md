---
title: Grafo — relaciones de include
summary: Despliega las relaciones de include alrededor de un archivo
section: reading
order: 40
updated: 2026-12-08
---

El **Grafo** dibuja las relaciones `#include` alrededor de un archivo (la raíz) como nodos y líneas. Sirve para ver qué cabeceras incluye un shader o, al revés, quién usa una cabecera.

[![Grafo con Lit.shader como raíz y los controles del grafo](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Elegir la raíz

- Haz clic en un archivo del panel de archivos de la izquierda y pasa a ser la raíz. Los archivos del espacio de trabajo están arriba, bajo `Assets`.
- O busca una ruta con **Búsqueda de archivos** arriba a la izquierda (pestañas Todo, Shader, HLSL y Compute).
- Haz doble clic en un nodo para convertirlo en la nueva raíz; su botón de diana hace lo mismo. Los botones `‹` `›` de arriba a la derecha recorren las raíces que visitaste.

## Moverse

- Arrastra un espacio vacío para desplazar la vista; haz zoom con la rueda del ratón o el trackpad.
- Botones abajo a la derecha: `−` `+` alejan y acercan, el porcentaje del centro vuelve al 100 %, el botón de ajustar muestra todo el grafo y la diana centra la raíz. Un doble clic en un espacio vacío también ajusta todo el grafo.
- Al cambiar la raíz o la dirección se muestra todo el grafo si cabe a un tamaño legible; si no, se centra la raíz.
- Muy alejado, un nodo solo muestra su nombre de archivo, en grande.
- La banda de abajo a la izquierda dice qué estás viendo: la raíz, la dirección la profundidad y el número de archivos.

## Nodos

- Un nodo muestra su tipo (SHADER, HLSL…), el nombre del archivo y la ruta del paquete. Un clic en un nodo lo deja resaltado junto con sus líneas; un clic en un espacio vacío lo suelta.
- El botón de flecha abre el archivo en la página Shaders. El botón de papelera quita el nodo del grafo por ahora (la raíz no se puede quitar).
- Los archivos del espacio de trabajo (`Assets/…`) también aparecen en el grafo: nodos con borde verde discontinuo, cuyos includes se resuelven con las mismas reglas que el análisis del editor. Su botón de flecha abre el archivo en la página Workspaces.
- `x2` o `x6` sobre una línea significa que el mismo include aparece varias veces.

## Controles del grafo

Abre el panel con el botón **Controles del grafo** de arriba a la derecha; `Esc` lo cierra.

- **Incluye**: expande hacia los archivos que incluye la raíz. **Incluido por**: expande hacia los archivos que incluyen la raíz.
- **Todas las aristas de inclusión**: dibuja también, en naranja, los include que quedan fuera del árbol (líneas hacia un archivo incluido desde varios sitios).
- **Profundidad**: cuántos niveles expandir. Si el grafo crece demasiado, bájala a 1 o 2. Los grafos de más de 1000 nodos se recortan.
- **Leyenda**: qué significan la raíz, los tipos de archivo y los colores de las líneas.
- **Avanzado: disposición y movimiento** (plegado al principio): Centro, Repulsión, Enlace, Radial y Distancia de enlace de la simulación, y FPS. El botón de actualizar restablece la disposición y los ajustes.
