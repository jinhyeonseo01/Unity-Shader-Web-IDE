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
  pageIntros: {
    code: {
      heading: "Lisez la bibliothèque de shaders d'Unity comme dans un IDE",
      body: "Ouvrez n'importe quel fichier de shader URP, Core ou Built-in et parcourez-le comme Unity le compile : allez à la définition, trouvez les références, lisez les infobulles et changez de mots-clés pour voir quelles branches #if restent actives.",
      points: ["Définitions et références dans URP, Core et Built-in", "Infobulles avec types, signatures et commentaires de documentation", "Variantes de mots-clés, branches #if inactives grisées", "Plan du fichier, recherche de fichiers et liens vers une ligne"],
    },
    edit: {
      heading: "Écrivez des shaders dans un espace de travail du navigateur",
      body: "Un espace de travail est un dossier Assets virtuel pour vos fichiers .shader et .hlsl. Incluez les bibliothèques URP et Core et retrouvez la même navigation vers les définitions, les infobulles, la complétion et l'analyse des mots-clés que sur les sources des paquets. Votre travail est enregistré dans le navigateur.",
      points: ["Modèles URP Unlit, Simple Lit, UI, blit plein écran, particules et compute", "Plusieurs espaces de travail, import et export ZIP", "Partage d'un espace de travail par lien", "Copie des shaders des paquets avec Copier dans l'espace de travail"],
    },
    index: {
      heading: "Cherchez chaque symbole HLSL",
      body: "L'index recherche environ 12 000 fonctions, macros, variables, structures et constant buffers des paquets URP, Core et Built-in. Filtrez par type, paquet et type de fichier, puis ouvrez la définition à sa ligne.",
      points: ["Recherche par partie du nom, sans tenir compte de la casse", "Filtres par type, paquet et type de fichier", "Signature, fichier et ligne pour chaque résultat", "Pages dédiées aux symboles importants"],
    },
    graph: {
      heading: "Suivez les relations #include",
      body: "Le graphe dessine les relations #include autour d'un shader ou d'un en-tête : les fichiers qu'il inclut, ou ceux qui l'utilisent. Choisissez une racine, une direction et une profondeur, puis ouvrez le fichier de n'importe quel nœud dans l'éditeur.",
      points: ["Directions Inclut et Inclus par", "Profondeur réglable, includes répétés comptés", "Fichiers de l'espace de travail résolus selon les règles de l'éditeur", "Ouverture du fichier d'un nœud dans la page Shaders"],
    },
    docs: {
      heading: "Des guides pour chaque partie de l'IDE",
      body: "De courts guides présentent l'interface, la lecture et la recherche de code, les variantes de mots-clés et l'analyseur, les réglages d'affichage, les espaces de travail et les raccourcis clavier.",
    },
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
