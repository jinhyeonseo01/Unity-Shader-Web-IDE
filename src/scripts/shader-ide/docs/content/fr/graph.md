---
title: Graphe — relations d'include
summary: Dépliez les relations d'include autour d'un fichier
section: reading
order: 40
updated: 2026-12-08
---

Le **Graphe** dessine les relations `#include` autour d'un fichier (la racine) sous forme de nœuds et de lignes. Il sert à voir quels en-têtes un shader inclut, ou à l'inverse qui utilise un en-tête.

[![Graphe avec Lit.shader comme racine, et les réglages du graphe](/images/ide-help/graph.webp)](/images/ide-help/graph.webp)

## Choisir la racine

- Cliquez sur un fichier dans le panneau Fichiers à gauche : il devient la racine. Les fichiers de l'espace de travail sont en haut, sous `Assets`.
- Ou cherchez un chemin avec **Recherche de fichiers** en haut à gauche (onglets Tout, Shader, HLSL et Compute).
- Double-cliquez sur un nœud pour en faire la nouvelle racine ; son bouton cible fait de même. Les boutons `‹` `›` en haut à droite parcourent les racines visitées.

## Se déplacer

- Faites glisser un espace vide pour déplacer la vue ; zoomez avec la molette ou le pavé tactile.
- Boutons en bas à droite : `−` `+` dézooment et zooment, le pourcentage au milieu revient à 100 %, le bouton d'ajustement montre tout le graphe et la cible centre la racine. Un double-clic sur un espace vide ajuste aussi tout le graphe.
- Quand vous changez de racine ou de sens, tout le graphe est montré s'il tient à une taille lisible ; sinon la racine est centrée.
- Très dézoomé, un nœud n'affiche plus que son nom de fichier, en grand.
- La bande en bas à gauche dit ce que vous voyez : la racine, le sens, la profondeur et le nombre de fichiers.

## Nœuds

- Un nœud affiche son type (SHADER, HLSL…), le nom du fichier et le chemin du paquet. Un clic sur un nœud le garde en surbrillance avec ses lignes ; un clic sur un espace vide le relâche.
- Le bouton flèche ouvre le fichier dans la page Shaders. Le bouton corbeille retire le nœud du graphe pour l'instant (la racine ne peut pas être retirée).
- Les fichiers de l'espace de travail (`Assets/…`) figurent aussi dans le graphe : nœuds à bordure verte en pointillés, dont les includes sont résolus selon les mêmes règles que l'analyse de l'éditeur. Leur bouton flèche ouvre le fichier dans la page Workspaces.
- `x2` ou `x6` sur une ligne signifie que le même include apparaît plusieurs fois.

## Réglages du graphe

Ouvrez le panneau avec le bouton **Réglages du graphe** en haut à droite ; `Esc` le ferme.

- **Inclut** : déplier vers les fichiers que la racine inclut. **Inclus par** : déplier vers les fichiers qui incluent la racine.
- **Toutes les arêtes d'inclusion** : dessine aussi, en orange, les include hors de l'arbre (lignes vers un fichier inclus depuis plusieurs endroits).
- **Profondeur** : combien de niveaux déplier. Si le graphe devient trop grand, descendez à 1 ou 2. Au-delà de 1000 nœuds, le graphe est tronqué.
- **Légende** : ce que signifient la racine, les types de fichiers et les couleurs des lignes.
- **Avancé : disposition et mouvement** (replié au départ) : Centre, Répulsion, Lien, Radial et Distance de lien de la simulation, et FPS. Le bouton d'actualisation rétablit la disposition et les réglages.
