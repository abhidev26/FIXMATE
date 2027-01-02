
import { z } from "zod";

const serviceCategories = [
  "plumbing",
  "electrical",
  "cleaning",
  "carpentry",
  "painting",
  "appliance-repair",
  "ac-repair",
  "pest-control",
  "other",
] as const;

export const serviceQuerySchema = z
  .object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(10),
    search: z.string().trim().max(100).optional(),
    category: z.enum(serviceCategories).optional(),
  })
  .strict();

export type ServiceQueryInput = z.infer<typeof serviceQuerySchema>;
