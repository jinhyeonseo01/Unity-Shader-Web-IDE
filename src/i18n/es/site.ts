import type { SiteTextTable } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteTextTable = {
  seoTitles: {
    code: `${SITE_NAME} — código fuente de shaders de Unity 6 URP con IntelliSense`,
    edit: `Editor de espacios de trabajo de shaders | ${SITE_NAME}`,
    index: `Índice de símbolos HLSL | ${SITE_NAME}`,
    graph: `Grafo de inclusiones | ${SITE_NAME}`,
    docs: `Ayuda y guías | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "Lee el código fuente de los shaders de Unity 6 URP/Core en el navegador con IntelliSense: ir a la definición, referencias, información al pasar el ratón y variantes de palabras clave, resueltas como las compila Unity.",
    edit: "Edita tus propios archivos .shader y .hlsl sobre Unity 6 URP/Core en el navegador, con el mismo IntelliSense, carpetas, importación y exportación ZIP y enlaces para compartir.",
    index: "Busca cada función, estructura, macro y variable HLSL de los shaders de Unity 6 URP/Core y salta a donde se define.",
    graph: "Sigue las relaciones #include entre los archivos de shaders de Unity 6 URP/Core en un grafo interactivo.",
    docs: `Guías de ${SITE_NAME}: la interfaz, las variantes de palabras clave, el analizador, los ajustes de visualización, los espacios de trabajo y los atajos.`,
  },
  noscript: {
    heading: "IntelliSense para shaders de Unity URP/Core",
    description:
      "Este IDE permite explorar el código de los shaders de Unity 6 URP/Core, moverse entre definiciones y referencias, editar espacios de trabajo y recorrer el índice de símbolos y el grafo.",
    note: "Este resumen es para rastreadores sin JavaScript y navegadores sencillos.",
    filesHeading: "Archivos de shaders representativos",
    routesHeading: "Páginas del IDE",
    routeLabels: {
      code: "Shaders",
      edit: "Espacios de trabajo",
      index: "Índice",
      graph: "Grafo",
      docs: "Documentos",
    },
  },
  scaffold: {
    internalLinksLabel: "Enlaces relacionados del IDE",
    homeLabel: "Inicio",
    browserRequirements: "Requiere JavaScript y un navegador moderno.",
    summaryLead:
      "Este IDE web sirve para leer en el navegador el código fuente de los shaders que incluye Unity 6 URP/Core, con definiciones, referencias, IntelliSense y edición de espacios de trabajo.",
    featuresHeading: "Funciones principales",
    supportLinksHeading: "Guías relacionadas",
    sourceIndexHeading: "Índice completo del código fuente de shaders",
    sourceIndexLabel: "Índice del código fuente de shaders",
    symbolIndexLabel: "Índice de símbolos HLSL",
    sourceIndexDescription:
      "Estos enlaces llevan a páginas de código fuente renderizadas en el servidor que los rastreadores pueden seguir.",
    representativeFilesDescription:
      "Estos identificadores de archivo son puntos de entrada representativos de los shaders de URP/Core que el IDE usa como referencia.",
    workbenchLinksDescription:
      "Estas páginas del IDE cubren la lectura de código, la edición de espacios de trabajo, la búsqueda de símbolos, la exploración del grafo y la documentación integrada.",
    featureList: [
      "Navegación por el código fuente de los shaders de Unity 6 URP/Core",
      "Ir a la definición, referencias y completación",
      "Edición de espacios de trabajo con importación y exportación ZIP",
      "Índice de símbolos y exploración del grafo de include",
    ],
  },
  helpSections: {
    start: "Primeros pasos",
    reading: "Leer código",
    analysis: "Análisis y ajustes",
    workspace: "Espacios de trabajo",
    reference: "Referencia",
  },
};
