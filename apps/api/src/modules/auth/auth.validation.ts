import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().nullable(),
  phone: z.string().min(10, "Phone number must be at least 10 digits").optional().nullable(),
  password: z.string().min(8, "Password must be at least 8 characters"),
}).refine((data) => data.email || data.phone, {
  message: "Either email or phone number is required",
  path: ["email"],
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address").optional().nullable(),
  phone: z.string().min(10, "Phone number must be at least 10 digits").optional().nullable(),
  password: z.string().min(1, "Password is required"),
}).refine((data) => data.email || data.phone, {
  message: "Either email or phone number is required",
  path: ["email"],
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
