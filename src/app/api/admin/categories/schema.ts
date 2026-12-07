import { z } from "zod";

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(1).max(160).regex(/^[a-z0-9-]+$/),
  description: z.string().trim().max(300).default(""),
  image: z.string().max(500).default(""),
  visible: z.boolean().default(true),
});
