---
title: Analizador y palabras clave
summary: Shader anfitrión y pase, entorno de renderizado, preajustes y palabras clave individuales, y código atenuado
section: analysis
order: 10
updated: 2026-12-09
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Un shader de Unity se compila de forma distinta para cada combinación de palabras clave. Que una palabra clave declarada como `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` esté activa decide qué bloques `#if` entran y cuáles se quedan fuera. El IDE evalúa los `#if` con las palabras clave que elegiste y **atenúa los bloques que no se compilan**. Ir a la definición y la información al pasar el puntero también siguen la rama activa.

[![Los bloques #if que no se compilan con las palabras clave actuales aparecen atenuados](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

Esas palabras clave se eligen en el **Analizador**.

## Abrir el analizador

- El botón **Analizador** (una lupa) de la barra izquierda. Se abre en el panel lateral; vuelve a pulsarlo para contraerlo. En pantallas estrechas el botón está en el extremo izquierdo de la barra de herramientas del editor y el analizador se abre como un cajón sobre el editor.
- El interruptor **Atenuar código inactivo** de la parte superior del panel es el mismo ajuste que en [Ajustes de visualización](?doc=display-settings), así que puedes activarlo y desactivarlo mientras cambias las palabras clave.

[![Panel del analizador](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## .shader anfitrión y pase

Una cabecera `.hlsl` no conoce sus palabras clave por sí sola: las declara el pase del shader que la incluye.

- **.shader anfitrión**: el shader que usa esta cabecera. Al principio es aquel en el que el índice analiza la cabecera. A `LitForwardPass.hlsl`, por ejemplo, le corresponde `Lit.shader`.
- **Pase**: los pases de ese shader que incluyen este archivo, con su nombre y su etiqueta LightMode. **Automático** es el pase que usa el índice: primero un pase Forward; si no hay, el que tiene menos archivos (`Automático: ForwardLit (UniversalForward)`). Elige otro pase para analizar el archivo en él.
- El recuadro azul de abajo resume el contexto en el que se analiza el archivo ahora mismo.
- Un archivo `.shader` tiene sus propios pases, así que no necesita anfitrión.
- Una cabecera que ningún pase de shader incluye, y un archivo del espacio de trabajo, se analizan solos y no tienen anfitrión.

## Entorno de renderizado

En **Entorno de renderizado**, dentro de la pestaña **Preajustes · Entorno de renderizado** del recuadro **Conexión de macros**, eliges los ajustes como en el inspector del URP Asset de Unity. El IDE analiza con las palabras clave de URP y los defines de plataforma que activan esos ajustes.

- **Plataforma**: la API gráfica para la que compilas (D3D11, Vulkan Android, Metal iOS…). Cada plataforma cambia los defines que añade Unity (`SHADER_API_*`, `UNITY_NO_DXT5nm`, etc.). Las plataformas que no se pudieron medir directamente aparecen marcadas como **inferida**.
- **Preajuste de entorno**: **PC Forward+** (el PC_RPAsset de la plantilla de URP), el mismo asset con otra ruta de renderizado (**PC Forward**, **PC Deferred**, **PC Deferred+**), **Mobile Forward** (Mobile_RPAsset) y **Desactivado** (sin palabras clave de URP). Cambia cualquier valor de abajo y pasa a **Personalizado**. Los supuestos de la escena, la plataforma y los ajustes de Player · Graphics se quedan como están.
- **Rendering / Lighting / Shadows / Renderer Features / Other**: ajustes del URP Asset y del renderer: ruta de renderizado (Forward, Forward+, Deferred, Deferred+), luces adicionales, cascadas de sombras, SSAO, calcomanías y más.
- **Player · Graphics**: ajustes del motor que no son palabras clave, como el espacio de color y la codificación de los mapas de normales.
- **Supuestos de la escena**: lo que los ajustes por sí solos no deciden: si la luz principal proyecta sombras, si una luz tiene cookie, el modo de iluminación de las luces Mixed, la niebla, etc.

El resumen de abajo lista las palabras clave que este entorno activa en el pase Forward. Pasa el puntero sobre una palabra clave para ver qué ajustes la activaron. Otros pases como GBuffer y DepthNormals se analizan con las palabras clave que les corresponden (Deferred activa `_RENDER_PASS_ENABLED` solo en el pase GBuffer, por ejemplo).

Si activas o desactivas en la pestaña **Macros individuales** una palabra clave que decide el entorno, se conserva como **anulación**; el resumen lista las palabras clave anuladas. **Quitar anulaciones** vuelve a los valores del entorno. El entorno de renderizado se guarda en este navegador y forma parte de la exportación de ajustes de macros.

## Preajustes de material y shader

El preajuste **Material y shader**, arriba en la misma pestaña, elige las palabras clave que activan el material y el objeto. No toca el entorno de renderizado, así que cualquier preajuste combina con cualquier preajuste de entorno.

| Preajuste | Pase | Qué activa |
|---|---|---|
| None | — | Ninguna palabra clave de material |
| Lit | Lit ForwardLit | GPU instancing, mapas de normales, metallic, occlusion y emission |
| ComplexLit | ComplexLit ForwardLit | Lit más clear coat (`_CLEARCOAT`) |
| Terrain Lit | TerrainLit ForwardLit | Lightmaps, mapas de normales y de máscara, mezcla por altura, normales de terreno por píxel |
| Lit + Lightmaps | Lit ForwardLit | Lit en un objeto con lightmap (`LIGHTMAP_ON`, lightmaps direccionales). Para Shadowmask, ajusta **Modo de iluminación de luces Mixed** en los supuestos de la escena |
| Lit + DOTS Instancing | Lit ForwardLit | DOTS instancing (Entities Graphics) en lugar de GPU instancing |
| Lit + Motion Vectors | Lit MotionVectors | GPU instancing, LOD cross-fade, velocidad precalculada |
| Lit + XR Single Pass | Lit ForwardLit | Lit más XR Single Pass Instanced (`STEREO_INSTANCING_ON`) |
| Unlit | Unlit Unlit | GPU instancing |
| SimpleLit | SimpleLit ForwardLit | GPU instancing, mapas de normales, specular y emission |
| BakedLit | BakedLit BakedLit | GPU instancing, mapa de normales, lightmaps (`LIGHTMAP_ON`, lightmaps direccionales) |
| Particles Unlit | ParticlesUnlit ForwardLit | Superficie transparente, partículas suaves |
| Particles Lit | ParticlesLit ForwardLit | Superficie transparente, mapa de normales, partículas suaves |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU instancing, mejor calidad de viento, mapa de normales, variación de tono |

Otras configuraciones son un preajuste de entorno más un ajuste: Deferred y Deferred+ son preajustes de entorno, las calcomanías están en **Renderer Features**, la rotación de reflection probes en **Other**, los Adaptive Probe Volumes en **Lighting**, y una luz con cookie es un supuesto de la escena.

Si cambias una palabra clave después de elegir un preajuste, su nombre pasa a **Personalizado**. **Exportar ajustes de macros** e **Importar ajustes de macros** (arriba del recuadro **Conexión de macros**) guardan en un archivo la combinación actual de palabras clave y el entorno de renderizado (plataforma, ajustes, supuestos de la escena, anulaciones) y los vuelven a cargar. Al importar un archivo antiguo sin entorno se conserva el entorno actual; las palabras clave que difieren de él se convierten en anulaciones.

## Palabras clave individuales

[![Lista de macros individuales](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

La pestaña **Macros individuales** activa y desactiva palabras clave de una en una. Haz clic en una fila para alternarla; pasa el puntero por encima para ver su descripción. El cuadro de búsqueda de arriba se queda fijo mientras te desplazas por la lista.

- Haz clic en el título de una sección para plegarla o desplegarla; el número de al lado cuenta sus entradas. Al principio solo está desplegada **Contexto del shader actual**, y una búsqueda despliega las secciones con coincidencias.
- **Contexto del shader actual** lista las palabras clave por línea `#pragma` (grupo de palabras clave). Un grupo con una sola palabra clave (`multi_compile _ _FOG`) es un interruptor; uno con varias es una lista para elegir una (**Desactivado** o **Ninguna** desactiva todo el grupo). Pasa el puntero sobre un grupo para ver dónde está declarado. Una palabra clave que activó el entorno de renderizado muestra **Activada por** debajo (los ajustes, supuestos de la escena o la plataforma que la activaron).

| Sección | Qué contiene |
|---|---|
| Contexto del shader actual | Todas las palabras clave que los pases que analizan este archivo declaran con `#pragma`. Las que también están en una sección de abajo indican cuál |
| URP Asset / Renderer | Luz principal y luces adicionales, sombras y sombras suaves, light layers y cookies, la ruta de renderizado (cluster light loop, native render pass, normales del G-buffer), rendering layers, LOD cross-fade, salida alfa |
| GI / Sondas | Probe volumes, evaluación SH, mezcla, box projection y atlas de reflection probes, muestreo bicúbico de lightmaps, mezcla Shadowmask y Subtractive |
| Renderer Features | Palabras clave que activa una Renderer Feature: oclusión ambiental e irradiancia en espacio de pantalla, sombras en espacio de pantalla, calcomanías DBuffer, reflejos en espacio de pantalla |
| Estado del objeto / motor | Palabras clave que el motor fija en cada draw: lightmaps en el objeto, instancing, modo de niebla, estéreo XR, el pase de sombras de luces puntuales, vistas de depuración |
| Material | Palabras clave que fija el inspector del material (Lit, SimpleLit, ComplexLit, Terrain, Particles), como `_NORMALMAP` y `_EMISSION` |
| Shader Graph | Defines que Shader Graph escribe en los shaders que genera: `SHADERGRAPH_PREVIEW` (todas las vistas previas del editor de grafos) y `SHADERGRAPH_PREVIEW_MAIN` (la vista previa principal). Actívalos para leer un archivo Custom Function tal como lo compila una vista previa. Como los ajustes de Unity, están definidos aunque no haya declaración |
| Ajustes de Unity Player | Defines que Unity fija a partir de los ajustes de Player, no palabras clave (espacio de color, codificación de lightmaps y mapas de normales, precisión de shaders, texturizado virtual, pre-transform de Vulkan). Activados, se definen como 1 aunque no haya declaración |
| Posprocesado | Palabras clave de los pases de posprocesado, final blit, salida HDR, escalado y lens flare |
| 2D / Naturaleza / Utilidades | Palabras clave de luces y sprites 2D, SpeedTree, iluminación diferida, SSAO, reflejos en espacio de pantalla, y pases de copia y blit |
| Personalizadas guardadas | Nombres que no están en las listas, añadidos por ti (**Añadir macro**). Se guardan en este navegador |

> En un grupo (`multi_compile _ A B C`) solo puede estar activa una palabra clave a la vez. La lista Contexto del shader actual respeta esa regla. Activar varias palabras clave del mismo grupo en las secciones de abajo da una combinación que Unity nunca compila.

## Volver atrás

- **Restablecer puente** en el analizador: devuelve a automático el anfitrión y el pase del archivo actual.
- Solo las palabras clave anuladas, a los valores del entorno: **Quitar anulaciones** en **Entorno de renderizado**, en la pestaña **Preajustes · Entorno de renderizado**.
- Todo, incluidas las palabras clave, los preajustes y el entorno de renderizado, al estado inicial: **Restablecer todo** en [Ajustes de visualización](?doc=display-settings).
