
import { z } from "zod";

const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number");

const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit Indian PIN code");

export const createAddressSchema = z
  .object({
    addressType: z.enum(["home", "work", "other"]).default("home"),
    fullName: z.string().trim().min(2).max(80),
    phone: indianPhoneSchema,
    houseNumber: z.string().trim().min(1).max(100),
    street: z.string().trim().min(1).max(150),
    area: z.string().trim().min(1).max(100),
    city: z.string().trim().min(2).max(80),
    state: z.string().trim().min(2).max(80),
    pincode: pincodeSchema,
    landmark: z.string().trim().max(150).optional(),
    isDefault: z.boolean().optional(),
  })
  .strict();

export const updateAddressSchema = z
  .object({
    addressType: z.enum(["home", "work", "other"]).optional(),
    fullName: z.string().trim().min(2).max(80).optional(),
    phone: indianPhoneSchema.optional(),
    houseNumber: z.string().trim().min(1).max(100).optional(),
    street: z.string().trim().min(1).max(150).optional(),
    area: z.string().trim().min(1).max(100).optional(),
    city: z.string().trim().min(2).max(80).optional(),
    state: z.string().trim().min(2).max(80).optional(),
    pincode: pincodeSchema.optional(),
    landmark: z.string().trim().max(150).optional(),
    isDefault: z.boolean().optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one address field to update",
  });

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
