---
title: Grafo — relaciones de include
summary: Despliega las relaciones de include alrededor de un archivo
section: reading
order: 40
updated: 2026-12-03
---

El **Grafo** dibuja las relaciones `#include` alrededor de un archivo (la raíz) como nodos y líneas. Sirve para ver qué cabeceras incluye un shader o, al revés, quién usa una cabecera.

[![Grafo con Lit.shader como raíz y los controles del grafo](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Elegir la raíz

- Haz clic en un archivo del panel Archivos de la izquierda y se convierte en la raíz.
- O busca una ruta con **Búsqueda de archivos** arriba a la izquierda (pestañas Todos, Shader, HLSL y Compute).
- El botón de diana de un nodo lo convierte en la nueva raíz. Los botones `‹` `›` de arriba a la derecha recorren las raíces visitadas.

## Nodos

- Un nodo muestra su tipo (SHADER, HLSL…), el nombre del archivo y la ruta del paquete. El nodo raíz tiene su propio color.
- El botón de flecha abre el archivo en la página Shaders. El botón de papelera quita el nodo del grafo por ahora (la raíz no se puede quitar).
- `x2` o `x6` en una línea significa que el mismo include aparece varias veces.

## Controles del grafo

Abre el panel con el botón **Controles del grafo** de arriba a la derecha.

- **Aguas abajo**: desplegar hacia los archivos que incluye la raíz. **Aguas arriba**: desplegar hacia los archivos que incluyen la raíz.
- **Referencias**: dibujar también las demás líneas de include entre los nodos desplegados.
- **Profundidad**: cuántos niveles desplegar. Si el grafo crece demasiado, bájala a 1 o 2. Los grafos de más de 1000 nodos se recortan.
- **Disposición** (Centro, Repulsión, Enlace, Radial, Dist. enlace) y **FPS** ajustan la simulación de la disposición. El botón de actualizar restablece la disposición y los ajustes.

Haz zoom con la rueda del ratón y arrastra una zona vacía para desplazarte.
