
import { z } from "zod";

export const updateCustomerProfileSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must contain at least 2 characters")
      .max(80, "Full name cannot exceed 80 characters")
      .optional(),

    phone: z
      .string()
      .trim()
      .regex(
        /^[6-9]\d{9}$/,
        "Please enter a valid 10-digit Indian mobile number"
      )
      .optional(),
  })
  .strict()
  .refine(
    (data) =>
      data.fullName !== undefined ||
      data.phone !== undefined,
    {
      message: "Provide at least one profile field to update",
    }
  );

export type UpdateCustomerProfileInput = z.infer<
  typeof updateCustomerProfileSchema
>;
