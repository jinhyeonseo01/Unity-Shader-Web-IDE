import type { SiteTextTable } from "../types";
import { SITE_NAME } from "../../lib/site-config";

export const SITE_TEXT: SiteTextTable = {
  seoTitles: {
    code: `${SITE_NAME} — исходный код шейдеров Unity 6 URP с IntelliSense`,
    edit: `Редактор рабочих областей шейдеров | ${SITE_NAME}`,
    index: `Индекс символов HLSL | ${SITE_NAME}`,
    graph: `Граф включений | ${SITE_NAME}`,
    docs: `Справка и руководства | ${SITE_NAME}`,
  },
  seoDescriptions: {
    code: "Исходный код шейдеров Unity 6 URP/Core в браузере с IntelliSense: переход к определению, ссылки, подсказки и варианты ключевых слов — так, как их компилирует Unity.",
    edit: "Редактируйте свои файлы .shader и .hlsl на основе Unity 6 URP/Core прямо в браузере: тот же IntelliSense, папки, импорт и экспорт ZIP и ссылки для обмена.",
    index: "Поиск любой функции, структуры, макроса и переменной HLSL в шейдерах Unity 6 URP/Core с переходом к месту определения.",
    graph: "Связи #include между файлами шейдеров Unity 6 URP/Core в виде интерактивного графа.",
    docs: `Руководства по ${SITE_NAME}: интерфейс, варианты ключевых слов, анализатор, настройки отображения, рабочие области и сочетания клавиш.`,
  },
  noscript: {
    heading: "Unity URP/Core Shader IntelliSense",
    description:
      "Эта IDE позволяет изучать код шейдеров Unity 6 URP/Core, переходить к определениям и ссылкам, редактировать рабочие области и просматривать индекс символов и граф.",
    note: "Эта сводка предназначена для поисковых роботов и браузеров без JavaScript.",
    filesHeading: "Типичные файлы шейдеров",
    routesHeading: "Разделы IDE",
    routeLabels: {
      code: "Shaders",
      edit: "Рабочие области",
      index: "Индекс",
      graph: "Граф",
      docs: "Документы",
    },
  },
  scaffold: {
    internalLinksLabel: "Связанные ссылки IDE",
    homeLabel: "Главная",
    browserRequirements: "Нужны JavaScript и современный браузер.",
    summaryLead:
      "Эта веб-IDE создана для чтения исходного кода шейдеров Unity 6 URP/Core в браузере с переходом к определениям и ссылкам, IntelliSense и редактированием в рабочих областях.",
    featuresHeading: "Основные возможности",
    supportLinksHeading: "Связанные руководства",
    sourceIndexHeading: "Полный индекс исходников шейдеров",
    sourceIndexLabel: "Индекс исходников шейдеров",
    symbolIndexLabel: "Индекс символов HLSL",
    sourceIndexDescription:
      "Эти ссылки ведут на страницы исходников, отрисованные на сервере, по которым могут пройти поисковые роботы.",
    representativeFilesDescription:
      "Эти идентификаторы файлов — типичные точки входа шейдеров URP/Core, на которые опирается эта IDE.",
    workbenchLinksDescription:
      "Эти страницы IDE охватывают чтение кода, редактирование рабочих областей, поиск символов, граф и встроенную документацию.",
    featureList: [
      "Просмотр исходников шейдеров Unity 6 URP/Core",
      "Переход к определению, ссылки и автодополнение",
      "Рабочие области с импортом и экспортом ZIP",
      "Индекс символов и граф include",
    ],
  },
  helpSections: {
    start: "Начало работы",
    reading: "Чтение кода",
    analysis: "Анализ и настройки",
    workspace: "Рабочие области",
    reference: "Справочник",
  },
};
