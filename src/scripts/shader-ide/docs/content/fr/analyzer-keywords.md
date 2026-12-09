---
title: Analyseur et mots-clés
summary: Shader hôte et passe, environnement de rendu, préréglages et mots-clés individuels, code estompé
section: analysis
order: 10
updated: 2026-12-09
aliases: [intellisense-analyzer-host-pass, intellisense-direct-links-and-macros, intellisense-detailed-settings]
---

Un shader Unity se compile différemment pour chaque combinaison de mots-clés. Qu'un mot-clé déclaré comme `#pragma multi_compile _ _MAIN_LIGHT_SHADOWS_CASCADE` soit actif ou non décide quels blocs `#if` sont compilés et lesquels disparaissent. L'IDE évalue les `#if` avec les mots-clés que vous avez choisis et **estompe les blocs qui ne se compilent pas**. L'accès à la définition et le survol suivent eux aussi la branche active.

[![Les blocs #if qui ne se compilent pas avec les mots-clés actuels sont estompés](/images/ide-help/inactive-code.webp)](/images/ide-help/inactive-code.webp)

C'est dans l'**Analyseur** que vous choisissez ces mots-clés.

## Ouvrir l'analyseur

- Le bouton **Analyseur** (une loupe) de la barre de gauche. Il s'ouvre dans le panneau latéral ; cliquez de nouveau pour le replier. Sur écran étroit, le bouton se trouve à l'extrémité gauche de la barre d'outils de l'éditeur et l'analyseur s'ouvre en tiroir par-dessus l'éditeur.
- L'interrupteur **Estomper le code inactif** en haut du panneau est le même réglage que dans [Affichage](?doc=display-settings) : vous pouvez l'activer ou le désactiver pendant que vous changez les mots-clés.

[![Panneau de l'analyseur](/images/ide-help/analyzer.webp)](/images/ide-help/analyzer.webp)

## Host .shader et passe

Un en-tête `.hlsl` ne connaît pas ses mots-clés tout seul : c'est la passe du shader qui l'inclut qui les déclare.

- **Host .shader** : le shader qui utilise cet en-tête. Au départ, celui dans lequel l'index analyse l'en-tête. `LitForwardPass.hlsl`, par exemple, reçoit `Lit.shader`.
- **Passe** : les passes de ce shader qui incluent ce fichier, avec leur nom et leur tag LightMode. **Auto** est la passe qu'utilise l'index : d'abord une passe Forward, sinon celle qui a le moins de fichiers (`Auto : ForwardLit (UniversalForward)`). Choisissez une autre passe pour y analyser le fichier.
- Le cadre bleu en dessous résume le contexte dans lequel le fichier est analysé en ce moment.
- Un fichier `.shader` a ses propres passes, il n'a donc pas besoin d'hôte.
- Un en-tête qu'aucune passe de shader n'inclut, et un fichier de l'espace de travail, sont analysés seuls et n'ont pas d'hôte.

## Environnement de rendu

Sous **Environnement de rendu**, dans l'onglet **Préréglages · Environnement de rendu** du cadre **Liaison des macros**, vous choisissez les réglages comme dans l'inspecteur de l'URP Asset d'Unity. L'IDE analyse avec les mots-clés URP et les defines de plateforme que ces réglages activent.

- **Plateforme** : l'API graphique ciblée par le build (D3D11, Vulkan Android, Metal iOS…). Chaque plateforme change les defines qu'Unity ajoute (`SHADER_API_*`, `UNITY_NO_DXT5nm`, etc.). Les plateformes qui n'ont pas pu être mesurées directement sont marquées **déduit**.
- **Préréglage d'environnement** : **PC Forward+** (le PC_RPAsset du modèle URP), le même asset avec un autre chemin de rendu (**PC Forward**, **PC Deferred**, **PC Deferred+**), **Mobile Forward** (Mobile_RPAsset) et **Désactivé** (aucun mot-clé URP). Modifiez une valeur en dessous et il devient **Personnalisé**. Les hypothèses sur la scène, la plateforme et les réglages Player · Graphics restent inchangés.
- **Rendering / Lighting / Shadows / Renderer Features / Other** : réglages de l'URP Asset et du renderer : chemin de rendu (Forward, Forward+, Deferred, Deferred+), lumières additionnelles, cascades d'ombres, SSAO, décalques, etc.
- **Player · Graphics** : réglages du moteur qui ne sont pas des mots-clés, comme l'espace colorimétrique et l'encodage des normal maps.
- **Hypothèses sur la scène** : ce que les réglages seuls ne décident pas : si la lumière principale projette des ombres, si une lumière a un cookie, le mode d'éclairage des lumières Mixed, le brouillard, etc.

Le résumé en dessous liste les mots-clés que cet environnement active dans la passe Forward. Survolez un mot-clé pour voir quels réglages l'ont activé. Les autres passes, comme GBuffer et DepthNormals, sont analysées avec les mots-clés qui leur conviennent (Deferred n'active `_RENDER_PASS_ENABLED` que dans la passe GBuffer, par exemple).

Activez ou désactivez dans l'onglet **Macros individuelles** un mot-clé décidé par l'environnement et il est conservé comme **remplacement** ; le résumé liste les mots-clés remplacés. **Effacer les remplacements** revient aux valeurs de l'environnement. L'environnement de rendu est enregistré dans ce navigateur et fait partie de l'export des réglages de macros.

## Préréglages matériau et shader

Le préréglage **Matériau et shader** en haut du même onglet choisit les mots-clés que le matériau et l'objet activent. Il ne touche pas à l'environnement de rendu : n'importe quel préréglage va avec n'importe quel préréglage d'environnement.

| Préréglage | Passe | Ce qu'il active |
|---|---|---|
| None | — | Aucun mot-clé de matériau |
| Lit | Lit ForwardLit | GPU instancing, maps normal, metallic, occlusion et emission |
| ComplexLit | ComplexLit ForwardLit | Lit plus clear coat (`_CLEARCOAT`) |
| Terrain Lit | TerrainLit ForwardLit | Lightmaps, normal maps et mask maps, mélange par hauteur, normales de terrain par pixel |
| Lit + Lightmaps | Lit ForwardLit | Lit sur un objet avec lightmap (`LIGHTMAP_ON`, lightmaps directionnelles). Pour Shadowmask, réglez **Mode d'éclairage des lumières Mixed** dans les hypothèses sur la scène |
| Lit + DOTS Instancing | Lit ForwardLit | DOTS instancing (Entities Graphics) au lieu du GPU instancing |
| Lit + Motion Vectors | Lit MotionVectors | GPU instancing, LOD cross-fade, vélocité précalculée |
| Lit + XR Single Pass | Lit ForwardLit | Lit plus XR Single Pass Instanced (`STEREO_INSTANCING_ON`) |
| Unlit | Unlit Unlit | GPU instancing |
| SimpleLit | SimpleLit ForwardLit | GPU instancing, maps normal, specular et emission |
| BakedLit | BakedLit BakedLit | GPU instancing, normal map, lightmaps (`LIGHTMAP_ON`, lightmaps directionnelles) |
| Particles Unlit | ParticlesUnlit ForwardLit | Surface transparente, particules douces |
| Particles Lit | ParticlesLit ForwardLit | Surface transparente, normal map, particules douces |
| SpeedTree8 | SpeedTree8 ForwardLit | GPU instancing, meilleure qualité de vent, normal map, variation de teinte |

Les autres configurations sont un préréglage d'environnement plus un réglage : Deferred et Deferred+ sont des préréglages d'environnement, les décalques sont sous **Renderer Features**, la rotation des reflection probes sous **Other**, les Adaptive Probe Volumes sous **Lighting**, et une lumière à cookie est une hypothèse sur la scène.

Modifiez un mot-clé après avoir choisi un préréglage et son nom devient **Personnalisé**. **Exporter les réglages de macros** et **Importer des réglages de macros** (en haut du cadre **Liaison des macros**) enregistrent dans un fichier la combinaison de mots-clés actuelle et l'environnement de rendu (plateforme, réglages, hypothèses sur la scène, remplacements), puis les rechargent. Importer un ancien fichier sans environnement conserve l'environnement actuel ; les mots-clés qui en diffèrent deviennent des remplacements.

## Mots-clés individuels

[![Liste des macros individuelles](/images/ide-help/keywords.webp)](/images/ide-help/keywords.webp)

L'onglet **Macros individuelles** active et désactive les mots-clés un par un. Cliquez sur une ligne pour la basculer ; survolez-la pour sa description. Le champ de recherche en haut reste en place quand vous faites défiler la liste.

- Cliquez sur le titre d'une section pour la replier ou la déplier ; le nombre à côté compte ses entrées. Seule **Contexte du shader actuel** est dépliée au départ, et une recherche déplie les sections qui contiennent une correspondance.
- **Contexte du shader actuel** liste les mots-clés par ligne `#pragma` (groupe de mots-clés). Un groupe à un seul mot-clé (`multi_compile _ _FOG`) est un interrupteur ; un groupe à plusieurs est une liste où l'on en choisit un (**Désactivé** ou **Aucun** désactive tout le groupe). Survolez un groupe pour voir où il est déclaré. Un mot-clé activé par l'environnement de rendu affiche **Activé par** en dessous (les réglages, hypothèses sur la scène ou la plateforme qui l'ont activé).

| Section | Contenu |
|---|---|
| Contexte du shader actuel | Tous les mots-clés que les passes analysant ce fichier déclarent avec `#pragma`. Les mots-clés présents aussi dans une section ci-dessous indiquent laquelle |
| URP Asset / Renderer | Lumières principale et additionnelles, ombres et ombres douces, light layers et cookies, chemin de rendu (cluster light loop, native render pass, normales G-buffer), rendering layers, LOD cross-fade, sortie alpha |
| GI / Sondes | Probe volumes, évaluation SH, mélange, box projection et atlas des reflection probes, échantillonnage bicubique des lightmaps, mixage Shadowmask et Subtractive |
| Renderer Features | Mots-clés qu'active une Renderer Feature : occlusion ambiante et irradiance en espace écran, ombres en espace écran, décalques DBuffer, réflexions en espace écran |
| Objet / état du moteur | Mots-clés que le moteur fixe à chaque draw : lightmaps sur l'objet, instancing, mode de brouillard, stéréo XR, passe d'ombre des lumières ponctuelles, vues de débogage |
| Matériau | Mots-clés que l'inspecteur du matériau fixe (Lit, SimpleLit, ComplexLit, Terrain, Particles), comme `_NORMALMAP` et `_EMISSION` |
| Shader Graph | Defines que Shader Graph écrit dans les shaders qu'il génère : `SHADERGRAPH_PREVIEW` (toutes les prévisualisations de l'éditeur de graphe) et `SHADERGRAPH_PREVIEW_MAIN` (la prévisualisation principale). Activez-les pour lire un fichier Custom Function tel qu'une prévisualisation le compile. Comme les réglages Unity, ils sont définis même sans déclaration |
| Réglages Unity Player | Defines qu'Unity fixe d'après les réglages Player, pas des mots-clés (espace colorimétrique, encodage des lightmaps et des normal maps, précision des shaders, texturage virtuel, pré-transformation Vulkan). Activés, ils valent 1 même sans déclaration |
| Post-traitement | Mots-clés des passes de post-traitement, final blit, sortie HDR, upscaling et lens flare |
| 2D / Nature / Utilitaires | Mots-clés des lumières et sprites 2D, de SpeedTree, de l'éclairage différé, du SSAO, des réflexions en espace écran, des passes de copie et de blit |
| Personnalisées enregistrées | Des noms absents des listes, ajoutés par vous (**Ajouter la macro**). Enregistrées dans ce navigateur |

> Un seul mot-clé d'un groupe (`multi_compile _ A B C`) est actif à la fois. La liste Contexte du shader actuel respecte cette règle. Activer plusieurs mots-clés du même groupe dans les sections ci-dessous donne une combinaison qu'Unity ne compile jamais.

## Revenir en arrière

- **Réinitialiser le pont** dans l'analyseur : remet l'hôte et la passe du fichier courant en automatique.
- Seulement les mots-clés remplacés, aux valeurs de l'environnement : **Effacer les remplacements** sous **Environnement de rendu** dans l'onglet **Préréglages · Environnement de rendu**.
- Tout, mots-clés, préréglages et environnement de rendu compris, à l'état de départ : **Tout réinitialiser** dans [Affichage](?doc=display-settings).
