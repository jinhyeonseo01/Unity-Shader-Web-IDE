import type { SiteTextTable } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteTextTable = {
  seoTitles: {
    code: `${SITE_NAME} — code source des shaders Unity 6 URP avec IntelliSense`,
    edit: `Éditeur d'espaces de travail de shaders | ${SITE_NAME}`,
    index: `Index des symboles HLSL | ${SITE_NAME}`,
    graph: `Graphe des inclusions | ${SITE_NAME}`,
    docs: `Aide et guides | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "Lisez le code source des shaders Unity 6 URP/Core dans le navigateur avec IntelliSense : aller à la définition, références, infobulles et variantes de mots-clés, résolus comme Unity les compile.",
    edit: "Modifiez vos propres fichiers .shader et .hlsl sur la base d'Unity 6 URP/Core dans le navigateur, avec le même IntelliSense, des dossiers, l'import et l'export ZIP et des liens de partage.",
    index: "Recherchez chaque fonction, structure, macro et variable HLSL des shaders Unity 6 URP/Core et allez à l'endroit où elle est définie.",
    graph: "Suivez les relations #include entre les fichiers de shaders Unity 6 URP/Core sous forme de graphe interactif.",
    docs: `Guides de ${SITE_NAME} : l'interface, les variantes de mots-clés, l'analyseur, les réglages d'affichage, les espaces de travail et les raccourcis.`,
  },
  noscript: {
    heading: "IntelliSense pour les shaders Unity URP/Core",
    description:
      "Cet IDE permet d'explorer le code des shaders Unity 6 URP/Core, de naviguer entre définitions et références, de modifier des espaces de travail et de parcourir l'index des symboles et le graphe.",
    note: "Ce résumé est destiné aux robots d'indexation sans JavaScript et aux navigateurs simples.",
    filesHeading: "Fichiers de shaders représentatifs",
    routesHeading: "Pages de l'IDE",
    routeLabels: {
      code: "Shaders",
      edit: "Espaces de travail",
      index: "Index",
      graph: "Graphe",
      docs: "Documents",
    },
  },
  scaffold: {
    internalLinksLabel: "Liens connexes de l'IDE",
    homeLabel: "Accueil",
    browserRequirements: "Nécessite JavaScript et un navigateur récent.",
    summaryLead:
      "Cet IDE web sert à lire dans le navigateur les sources des shaders livrées avec Unity 6 URP/Core, en passant par les définitions, les références, IntelliSense et l'édition d'espaces de travail.",
    featuresHeading: "Fonctionnalités principales",
    supportLinksHeading: "Guides connexes",
    sourceIndexHeading: "Index complet des sources de shaders",
    sourceIndexLabel: "Index des sources de shaders",
    symbolIndexLabel: "Index des symboles HLSL",
    sourceIndexDescription:
      "Ces liens mènent à des pages de sources rendues côté serveur que les robots d'indexation peuvent suivre.",
    representativeFilesDescription:
      "Ces identifiants de fichiers sont des points d'entrée représentatifs des shaders URP/Core, que l'IDE utilise comme repères de référence.",
    workbenchLinksDescription:
      "Ces pages de l'IDE couvrent la lecture du code, l'édition d'espaces de travail, la recherche de symboles, l'exploration du graphe et la documentation intégrée.",
    featureList: [
      "Parcours des sources des shaders Unity 6 URP/Core",
      "Aller à la définition, références et complétion",
      "Édition d'espaces de travail avec import et export ZIP",
      "Index des symboles et exploration du graphe d'include",
    ],
  },
  helpSections: {
    start: "Pour commencer",
    reading: "Lire le code",
    analysis: "Analyse et réglages",
    workspace: "Espaces de travail",
    reference: "Référence",
  },
};
