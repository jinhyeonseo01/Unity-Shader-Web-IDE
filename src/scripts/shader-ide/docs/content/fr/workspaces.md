---
title: Espaces de travail
summary: Écrivez et modifiez des shaders dans un dossier Assets virtuel, dans le navigateur
section: workspace
order: 10
updated: 2026-12-03
aliases: [workspace-files]
---

Les **Espaces de travail** vous donnent un dossier `Assets/` virtuel dans le navigateur pour y écrire des shaders. Incluez les shaders des paquets : l'accès à la définition, le survol, la complétion et l'analyse des mots-clés fonctionnent comme sur la page Shaders. Aucun vrai projet Unity n'est touché.

[![Modifier un shader dans un espace de travail](/images/ide-help/workspaces.webp)](/images/ide-help/workspaces.webp)

## Premiers pas

1. Ouvrez **Espaces de travail** depuis le menu du haut.
2. Utilisez **Créer un fichier** et **Créer un dossier** dans l'en-tête du panneau Fichiers, ou faites un clic droit sur un dossier. Saisissez le nom dans l'arborescence et appuyez sur `Enter` ; `Esc` annule.
3. Avec le mode de la barre d'outils sur **Édition**, vous pouvez modifier le fichier tout de suite. **Lecture** le met en lecture seule.
4. Les modifications sont enregistrées dans le navigateur au fil de la saisie. `Ctrl(Cmd)+S` enregistre l'état actuel immédiatement.

## Plusieurs espaces de travail

Le nom de l'espace de travail, à droite de la ligne `Assets`, ouvre le menu des espaces de travail : choisissez-en un pour y passer (celui qui est ouvert est coché), ou créez, renommez ou supprimez-en un. Il reste toujours au moins un espace de travail.

## Modèles de fichier

| Modèle | Point de départ |
|---|---|
| `.shader` (URP Unlit) | Le modèle par défaut pour `.shader`. Un shader non éclairé calqué sur URP Unlit.shader : texture, couleur, alpha clip, brouillard, passes DepthOnly et DepthNormalsOnly |
| `.shader` (URP Simple Lit, Blinn-Phong) | Un shader éclairé avec ombres, lumières additionnelles et GI par sondes, plus les passes ShadowCaster, DepthOnly, DepthNormalsOnly et Meta |
| `.shader` (uGUI Image / Canvas UI) | Un shader d'UI qui gère le stencil de Mask, `UNITY_UI_CLIP_RECT` et `UNITY_UI_ALPHACLIP` |
| `.shader` (URP Fullscreen Blit / PostFX) | Un effet plein écran sur `Blit.hlsl` de Core (`Vert`, `_BlitTexture`) |
| `.shader` (URP Particles Unlit) | Un shader de particules écrit entièrement dans le fichier : couleur de sommet, mode de mélange, brouillard et particules douces |
| `.urtshader` (Unified RT wrapper) | Un point d'entrée Unified Ray Tracing et un `.hlsl` inclus à côté |
| `.hlsl` (URP helper include) | Une fonction d'aide pour la lumière principale avec `Core.hlsl` et `Lighting.hlsl` |
| `.hlsl` (Shader Graph Custom Function) | Une fonction personnalisée Shader Graph en mode File (`_float` et `_half`) |
| `.hlsli` / `.cginc` | Une aide partagée avec un include guard |
| `.compute` (RWTexture kernel) | Un exemple de kernel `CSMain` |
| `.txt` | Un fichier vide |

Vous pouvez enregistrer des fichiers `.shader`, `.urtshader`, `.hlsl`, `.hlsli`, `.cginc`, `.compute` et `.txt` ; un nom sans l'une de ces extensions reçoit `.hlsl`. **Nouveau fichier** part du modèle par défaut de l'extension saisie. **Nouveau à partir d’un modèle**, dans le menu contextuel, part de n'importe quel modèle ci-dessus, avec son nom de fichier sélectionné pour le modifier.

## Travailler avec l'arborescence

Avec le focus dans le panneau Fichiers :

- `F2` renomme sur place (le nom sans l'extension est sélectionné), `Delete` ou `Backspace` supprime (après confirmation).
- `Ctrl(Cmd)+C` / `X` / `V` copient, coupent et collent ; `Ctrl(Cmd)+D` duplique.
- `Ctrl(Cmd)+Shift+C` copie le chemin relatif (`Assets/...`).
- Glisser-déposer pour déplacer. Le menu contextuel propose Nouveau fichier, Nouveau à partir d’un modèle, Nouveau dossier, Couper, Copier, Coller, Dupliquer, Copier le chemin relatif, Renommer, Supprimer, Tout replier et Tout déplier.
- `Ctrl(Cmd)` et `Shift` sélectionnent plusieurs entrées. Les raccourcis et commandes de menu s'appliquent à la dernière sélectionnée.

La racine `Assets` ne peut être ni renommée ni supprimée.

## Modifier un fichier de paquet — Copier dans l'espace de travail

Les fichiers de la page Shaders sont en lecture seule. Clic droit sur un onglet ou un fichier de la liste → **Copier dans l'espace de travail** le copie sous `Assets/Localized/...` et passe aux espaces de travail. `<URP>/Shaders/Lit.shader`, par exemple, devient `Assets/Localized/URP/Shaders/Lit.shader`. L'original reste tel quel, et vous expérimentez sur la copie.

## Chemins d'include

- Incluez les fichiers de paquet avec le même chemin que dans Unity : `#include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"`.
- Entre fichiers de l'espace de travail, utilisez un chemin relatif (`#include "ToonLighting.hlsl"`, `"../Common.hlsl"`) ou un chemin `Assets/...`. **Copier le chemin relatif** dans l'arborescence donne le chemin exact.

## Exporter et charger un ZIP

- **Exporter en ZIP** (menu **⋯** de l'explorateur) : télécharge tout l'espace de travail en ZIP. Les chemins dans le ZIP omettent `Assets/`.
- **Charger un ZIP** (menu **⋯** de l'explorateur) : choisissez un ZIP, puis les types de fichiers à importer. Les fichiers au même chemin sont écrasés.

## Partager par lien ou intégration

Dans les espaces de travail, **Copier le lien** et **Copier l'intégration** compressent les fichiers de l'espace de travail dans l'adresse : qui l'ouvre obtient les mêmes fichiers. Une intégration est en lecture seule par défaut ; ajoutez `embedMode=editable` à l'adresse pour rendre modifiable l'intégration d'un espace de travail. Un gros espace de travail donne une longue adresse que les messageries peuvent tronquer : envoyez plutôt un ZIP.
