import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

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
  ideHelpDocs,
};
