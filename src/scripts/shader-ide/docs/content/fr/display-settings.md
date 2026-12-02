---
title: Affichage et réinitialisations
summary: Estompage du code inactif, historique récent, réinitialisation des réglages et des données, débogage
section: analysis
order: 20
updated: 2026-12-03
aliases: [intellisense-general-tab, intellisense-cache-and-reset]
---

Ouvrez-le avec le bouton **Affichage** (des curseurs) de la barre de gauche.

[![Panneau Affichage](/images/ide-help/display.webp)](/images/ide-help/display.webp)

## Estomper le code inactif

Activé par défaut. Estompe les blocs `#if` que les mots-clés actuels ne compilent pas et grise les symboles qu'ils contiennent. Désactivez-le pour voir tous les blocs avec les mêmes couleurs. Les blocs compilés dépendent des réglages de [Analyseur et mots-clés](?doc=analyzer-keywords).

## Historique récent

Enregistre les onglets ouverts et l'état des pages Espaces de travail, Graphe, Documents et Index, et les rouvre la fois suivante. Un historique enregistré qui ne correspond plus aux données du site (après un déploiement qui a modifié des fichiers, par exemple) est abandonné de lui-même. **Effacer l'historique** n'efface que cet historique.

## Réinitialiser les réglages

Remet à leurs valeurs par défaut les options d'affichage, le contexte de l'analyseur (hôte et passe) du fichier courant, le choix du préréglage et des mots-clés, et l'environnement de rendu (plateforme comprise). Les fichiers des espaces de travail ne sont pas touchés.

## Données des espaces de travail

**Réinitialiser les données** supprime tous les fichiers des espaces de travail, les liaisons de l'analyseur, les onglets des espaces de travail et les sessions d'édition. C'est irréversible : exportez d'abord les fichiers utiles en ZIP.

## Débogage — Runtime Trace

Pour les développeurs. Une fois activé, il consigne dans la console du navigateur ce que font la page et le worker d'analyse. Il s'applique tout de suite, sans rechargement, et Réinitialiser les réglages n'y touche pas. Quand vous signalez un problème, un journal de la console aide beaucoup à en trouver la cause.
