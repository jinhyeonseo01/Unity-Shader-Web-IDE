import type { SiteTextTable } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteTextTable = {
  seoTitles: {
    code: `${SITE_NAME} — código-fonte de shaders do Unity 6 URP com IntelliSense`,
    edit: `Editor de espaços de trabalho de shaders | ${SITE_NAME}`,
    index: `Índice de símbolos HLSL | ${SITE_NAME}`,
    graph: `Grafo de inclusões | ${SITE_NAME}`,
    docs: `Ajuda e guias | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "Leia no navegador o código-fonte dos shaders URP/Core da Unity 6 com IntelliSense: ir para definição, referências, informações ao passar o mouse e variantes de palavras-chave, resolvidas como a Unity as compila.",
    edit: "Edite seus próprios arquivos .shader e .hlsl sobre URP/Core da Unity 6 no navegador, com o mesmo IntelliSense, pastas, importação e exportação ZIP e links de compartilhamento.",
    index: "Pesquise cada função, struct, macro e variável HLSL dos shaders URP/Core da Unity 6 e vá até onde é definida.",
    graph: "Siga as relações #include entre os arquivos de shader URP/Core da Unity 6 num grafo interativo.",
    docs: `Guias do ${SITE_NAME}: a interface, as variantes de palavras-chave, o analisador, as configurações de exibição, os espaços de trabalho e os atalhos.`,
  },
  noscript: {
    heading: "IntelliSense para shaders URP/Core da Unity",
    description:
      "Este IDE permite explorar o código dos shaders URP/Core da Unity 6, navegar entre definições e referências, editar espaços de trabalho e percorrer o índice de símbolos e o grafo.",
    note: "Este resumo é para rastreadores sem JavaScript e navegadores simples.",
    filesHeading: "Arquivos de shader representativos",
    routesHeading: "Páginas do IDE",
    routeLabels: {
      code: "Shaders",
      edit: "Espaços de trabalho",
      index: "Índice",
      graph: "Grafo",
      docs: "Documentos",
    },
  },
  scaffold: {
    internalLinksLabel: "Links relacionados do IDE",
    homeLabel: "Início",
    browserRequirements: "Requer JavaScript e um navegador moderno.",
    summaryLead:
      "Este IDE web serve para ler no navegador o código-fonte dos shaders incluídos na URP/Core da Unity 6, com definições, referências, IntelliSense e edição de espaços de trabalho.",
    featuresHeading: "Principais recursos",
    supportLinksHeading: "Guias relacionados",
    sourceIndexHeading: "Índice completo do código-fonte de shaders",
    sourceIndexLabel: "Índice do código-fonte de shaders",
    symbolIndexLabel: "Índice de símbolos HLSL",
    sourceIndexDescription:
      "Estes links levam a páginas de código-fonte renderizadas no servidor que os rastreadores podem seguir.",
    representativeFilesDescription:
      "Estes identificadores de arquivo são pontos de entrada representativos dos shaders URP/Core que o IDE usa como referência.",
    workbenchLinksDescription:
      "Estas páginas do IDE cobrem a leitura de código, a edição de espaços de trabalho, a pesquisa de símbolos, a exploração do grafo e a documentação integrada.",
    featureList: [
      "Navegação pelo código-fonte dos shaders URP/Core da Unity 6",
      "Ir para definição, referências e autocompletar",
      "Edição de espaços de trabalho com importação e exportação ZIP",
      "Índice de símbolos e exploração do grafo de include",
    ],
  },
  helpSections: {
    start: "Primeiros passos",
    reading: "Leitura de código",
    analysis: "Análise e configurações",
    workspace: "Espaços de trabalho",
    reference: "Referência",
  },
};
