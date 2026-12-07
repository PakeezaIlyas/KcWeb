import { z } from "zod";
import { BANNER_PLACEMENTS } from "@/db/schema";

export const bannerSchema = z.object({
  placement: z.enum(BANNER_PLACEMENTS),
  title: z.string().trim().max(120).default(""),
  subtitle: z.string().trim().max(300).default(""),
  image: z.string().min(1).max(500).refine(s => s.startsWith("/") || s.startsWith("https://"), "invalid image URL"),
  link: z.string().trim().max(300).default(""),
  ctaLabel: z.string().trim().max(40).default(""),
  active: z.boolean().default(true),
});
