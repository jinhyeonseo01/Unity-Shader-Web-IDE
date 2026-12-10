---
title: Affichage et réinitialisations
summary: Estompage du code inactif, historique récent, réinitialisation des réglages et des données, débogage
section: analysis
order: 20
updated: 2026-12-09
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Ouvrez-le avec le bouton **Affichage** (des curseurs) de la barre de gauche.

[![Panneau Affichage](/images/ide-help/display.webp)](/images/ide-help/display.webp)

## Estomper le code inactif

Activé par défaut. Estompe les blocs `#if` que les mots-clés actuels ne compilent pas et grise les symboles qu'ils contiennent. Désactivez-le pour voir tous les blocs avec les mêmes couleurs. Les blocs compilés dépendent des réglages de [Analyseur et mots-clés](?doc=analyzer-keywords). Le même interrupteur se trouve en haut du panneau Analyseur.

## Historique récent

Enregistre les onglets ouverts et l'état des pages Espaces de travail, Graphe, Documents et Index, et les rouvre la fois suivante. Un historique enregistré qui ne correspond plus aux données du site (après un déploiement qui a modifié des fichiers, par exemple) est abandonné de lui-même. **Effacer l'historique** n'efface que cet historique.

## Réinitialiser les réglages

Rétablit les valeurs par défaut groupe par groupe. Le bouton **Réinitialiser** de chaque ligne ne touche que ce groupe ; **Tout réinitialiser** en haut rétablit les quatre à la fois. Les fichiers des espaces de travail, l'historique récent et le débogage ne sont pas touchés.

- **Affichage** : réactive l'estompage du code inactif.
- **Mots-clés** : le préréglage de shader, l'environnement de rendu (plateforme comprise) et les mots-clés ajoutés.
- **Ponts d'analyse** : le contexte de l'analyseur (hôte et passe) enregistré pour chaque fichier. Pour ne rétablir que le fichier courant, utilisez **Réinitialiser shader et passe** dans le panneau de l'analyseur.
- **Disposition** : le zoom du code (écrans larges et étroits, chacun) et la largeur du panneau latéral.

## Données des espaces de travail

**Réinitialiser les données** supprime tous les fichiers des espaces de travail, les liaisons de l'analyseur, les onglets des espaces de travail et les sessions d'édition. C'est irréversible : exportez d'abord les fichiers utiles en ZIP.

## Débogage — Runtime Trace

Pour les développeurs. Une fois activé, il consigne dans la console du navigateur ce que font la page et le worker d'analyse. Il s'applique tout de suite, sans rechargement, et Réinitialiser les réglages n'y touche pas. Quand vous signalez un problème, un journal de la console aide beaucoup à en trouver la cause.
