---
title: Espacios de trabajo
summary: Escribe y modifica shaders en una carpeta Assets virtual dentro del navegador
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

Los **Espacios de trabajo** te dan una carpeta `Assets/` virtual en el navegador para escribir shaders. Incluye los shaders de los paquetes, e ir a la definición, la información al pasar el puntero, el autocompletado y el análisis de palabras clave funcionan igual que en la página Shaders. No se toca ningún proyecto real de Unity.

[![Editar un shader en un espacio de trabajo](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## Para empezar

1. Abre **Espacios de trabajo** en el menú superior.
2. Usa **Crear archivo** y **Crear carpeta** en la cabecera del panel Archivos, o haz clic derecho en una carpeta. Escribe el nombre en el árbol y pulsa `Enter`; `Esc` cancela.
3. Con el modo de la barra de herramientas en **Edición** puedes modificar el archivo enseguida. **Lectura** lo deja en solo lectura.
4. Los cambios se guardan en el navegador mientras escribes. `Ctrl(Cmd)+S` guarda el estado actual al instante.

## Varios espacios de trabajo

El nombre del espacio de trabajo, a la derecha de la fila `Assets`, abre el menú de espacios de trabajo: elige uno para cambiar a él (el abierto lleva una marca), o crea, renombra o elimina uno. Siempre queda al menos un espacio de trabajo.

## Plantillas de archivo

| Plantilla | Con qué empieza |
|---|---|
| `.shader` (URP Unlit) | La predeterminada para `.shader`. Un shader sin iluminación con la forma de URP Unlit.shader: textura, color, alpha clip, niebla y pases DepthOnly y DepthNormalsOnly |
| `.shader` (URP Simple Lit, Blinn-Phong) | Un shader iluminado con sombras, luces adicionales y GI de sondas, más los pases ShadowCaster, DepthOnly, DepthNormalsOnly y Meta |
| `.shader` (uGUI Image / Canvas UI) | Un shader de UI que maneja el stencil de Mask, `UNITY_UI_CLIP_RECT` y `UNITY_UI_ALPHACLIP` |
| `.shader` (URP Fullscreen Blit / PostFX) | Un efecto de pantalla completa sobre `Blit.hlsl` de Core (`Vert`, `_BlitTexture`) |
| `.shader` (URP Particles Unlit) | Un shader de partículas escrito por completo en el archivo: color de vértice, modo de mezcla, niebla y partículas suaves |
| `.urtshader` (Unified RT wrapper) | Un punto de entrada de Unified Ray Tracing y un `.hlsl` incluido al lado |
| `.hlsl` (URP helper include) | Una función auxiliar para la luz principal con `Core.hlsl` y `Lighting.hlsl` |
| `.hlsl` (Shader Graph Custom Function) | Una función personalizada de Shader Graph en modo File (`_float` y `_half`) |
| `.hlsli` / `.cginc` | Un auxiliar compartido con include guard |
| `.compute` (RWTexture kernel) | Un ejemplo de kernel `CSMain` |
| `.txt` | Un archivo vacío |

Puedes guardar archivos `.shader`, `.urtshader`, `.hlsl`, `.hlsli`, `.cginc`, `.compute` y `.txt`; a un nombre sin una de estas extensiones se le añade `.hlsl`. **Nuevo archivo** empieza con la plantilla predeterminada de la extensión que escribas. **Nuevo desde plantilla**, en el menú contextual, empieza desde cualquier plantilla de arriba, con su nombre de archivo seleccionado para cambiarlo.

## Trabajar con el árbol de archivos

Con el foco en el panel Archivos:

- `F2` renombra en el sitio (queda seleccionado el nombre sin la extensión), `Delete` o `Backspace` elimina (tras una confirmación).
- `Ctrl(Cmd)+C` / `X` / `V` copian, cortan y pegan; `Ctrl(Cmd)+D` duplica.
- `Ctrl(Cmd)+Shift+C` copia la ruta relativa (`Assets/...`).
- Arrastra y suelta para mover. El menú contextual tiene Nuevo archivo, Nuevo desde plantilla, Nueva carpeta, Cortar, Copiar, Pegar, Duplicar, Copiar ruta relativa, Renombrar, Eliminar, Contraer todo y Expandir todo.
- `Ctrl(Cmd)` y `Shift` seleccionan varias entradas. Los atajos y los comandos del menú se aplican a la última seleccionada.

La raíz `Assets` no se puede renombrar ni eliminar.

## Cambiar un archivo de paquete — Copiar al espacio de trabajo

Los archivos de la página Shaders son de solo lectura. Clic derecho en una pestaña o en un archivo de la lista → **Copiar al espacio de trabajo** lo copia en `Assets/Localized/...` y cambia a los espacios de trabajo. `<URP>/Shaders/Lit.shader`, por ejemplo, pasa a ser `Assets/Localized/URP/Shaders/Lit.shader`. El original queda como está y tú experimentas con la copia.

## Rutas de include

- Incluye los archivos de paquete con la misma ruta que en Unity: `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`.
- Entre archivos del espacio de trabajo, usa una ruta relativa (`#include "ToonLighting.hlsl"`, `"../Common.hlsl"`) o una ruta `Assets/...`. **Copiar ruta relativa** en el árbol te da la ruta exacta.

## Exportar y cargar un ZIP

- **Exportar ZIP** (menú **⋯** del explorador): descarga todo el espacio de trabajo como ZIP. Las rutas del ZIP omiten `Assets/`.
- **Cargar ZIP** (menú **⋯** del explorador): elige un ZIP y luego los tipos de archivo que quieres importar. Los archivos con la misma ruta se sobrescriben.

## Compartir con un enlace o una inserción

En los espacios de trabajo, **Copiar enlace** y **Copiar inserción** comprimen los archivos del espacio de trabajo en la dirección, de modo que quien la abra obtiene los mismos archivos. Una inserción es de solo lectura por defecto; añade `embedMode=editable` a la dirección para que la inserción de un espacio de trabajo sea editable. Un espacio de trabajo grande genera una dirección larga que las apps de chat pueden cortar, así que envía un ZIP en su lugar.
