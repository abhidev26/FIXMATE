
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

export const createServiceSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(3, "Service name must contain at least 3 characters")
      .max(100, "Service name cannot exceed 100 characters"),

    description: z
      .string()
      .trim()
      .min(20, "Description must contain at least 20 characters")
      .max(2000, "Description cannot exceed 2000 characters"),

    category: z.enum(serviceCategories),

    basePrice: z
      .number()
      .finite()
      .min(0, "Price cannot be negative")
      .max(1000000, "Price is too high"),

    estimatedDuration: z
      .number()
      .int()
      .min(15, "Duration must be at least 15 minutes")
      .max(1440, "Duration cannot exceed 24 hours"),

    imageUrl: z
      .string()
      .trim()
      .url("Enter a valid image URL")
      .max(2048)
      .optional(),

    features: z
      .array(
        z.string().trim().min(2).max(100)
      )
      .max(20, "Maximum 20 service features allowed")
      .default([]),
  })
  .strict();

export const updateServiceSchema = z
  .object({
    name: z.string().trim().min(3).max(100).optional(),

    description: z.string().trim().min(20).max(2000).optional(),

    category: z.enum(serviceCategories).optional(),

    basePrice: z.number().finite().min(0).max(1000000).optional(),

    estimatedDuration: z.number().int().min(15).max(1440).optional(),

    imageUrl: z
      .string()
      .trim()
      .url()
      .max(2048)
      .nullable()
      .optional(),

    features: z
      .array(z.string().trim().min(2).max(100))
      .max(20)
      .optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one service field to update",
  });

export const updateServiceStatusSchema = z
  .object({
    status: z.enum(["active", "inactive"]),
  })
  .strict();

export type CreateServiceInput = z.infer<typeof createServiceSchema>;
export type UpdateServiceInput = z.infer<typeof updateServiceSchema>;
export type UpdateServiceStatusInput = z.infer<
  typeof updateServiceStatusSchema
>;
