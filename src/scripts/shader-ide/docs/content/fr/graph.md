---
title: Graphe — relations d'include
summary: Dépliez les relations d'include autour d'un fichier
section: reading
order: 40
updated: 2026-12-03
---

Le **Graphe** dessine les relations `#include` autour d'un fichier (la racine) sous forme de nœuds et de lignes. Il sert à voir quels en-têtes un shader inclut, ou à l'inverse qui utilise un en-tête.

[![Graphe avec Lit.shader comme racine, et les réglages du graphe](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Choisir la racine

- Cliquez sur un fichier dans le panneau Fichiers à gauche et il devient la racine.
- Ou cherchez un chemin avec **Recherche de fichiers** en haut à gauche (onglets Tous, Shader, HLSL et Compute).
- Le bouton cible d'un nœud fait de ce nœud la nouvelle racine. Les boutons `‹` `›` en haut à droite parcourent les racines visitées.

## Nœuds

- Un nœud affiche son type (SHADER, HLSL…), le nom du fichier et le chemin dans le paquet. Le nœud racine a sa propre couleur.
- Le bouton flèche ouvre le fichier sur la page Shaders. Le bouton corbeille retire temporairement le nœud du graphe (la racine ne peut pas être retirée).
- `x2` ou `x6` sur une ligne signifie que le même include apparaît plusieurs fois.

## Réglages du graphe

Ouvrez le panneau avec le bouton **Réglages du graphe** en haut à droite.

- **Aval** : déplier vers les fichiers que la racine inclut. **Amont** : déplier vers les fichiers qui incluent la racine.
- **Références** : dessiner aussi les autres lignes d'include entre les nœuds dépliés.
- **Profondeur** : combien de niveaux déplier. Si le graphe devient trop grand, descendez à 1 ou 2. Les graphes de plus de 1000 nœuds sont tronqués.
- **Disposition** (Centre, Répulsion, Lien, Radial, Dist. lien) et **IPS** règlent la simulation de disposition. Le bouton d'actualisation réinitialise la disposition et les réglages.

Zoomez avec la molette, et faites glisser une zone vide pour vous déplacer.
