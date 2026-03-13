import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const authoredDocs = defineCollection({
  loader: glob({
    base: "./book",
    pattern: ["**/*.{md,mdx}", "!generated/**", "!i18n/**"],
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }),
});

const docOverrides = defineCollection({
  loader: glob({
    base: "./book/i18n",
    pattern: "**/*.{md,mdx}",
  }),
  schema: z.object({
    title: z.string().optional(),
    description: z.string().optional(),
  }),
});

const ideHelpDocs = defineCollection({
  loader: glob({
    base: "./src/scripts/shader-viewer-v2/docs/content",
    pattern: [
      "ko/*.md",
      "en/*.md",
      "zh/*.md",
      "ja/*.md",
    ],
  }),
  schema: z.object({
    title: z.string().min(1),
    summary: z.string().min(1),
    section: z.enum(["overview", "workspace", "intellisense", "support"]),
    order: z.number().int().nonnegative(),
  }),
});

export const collections = {
  authoredDocs,
  docOverrides,
  ideHelpDocs,
};
