import { z } from "zod";

export const getAgentsQuerySchema = z.object({
  verificationStatus: z.enum(["PENDING", "VERIFIED", "REJECTED"]).optional(),
  availabilityStatus: z.enum(["OFFLINE", "ONLINE", "BUSY"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});

export const createAgentSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  email: z.string().email("Invalid email address").optional().nullable(),
  phone: z.string().min(10, "Phone number must be at least 10 digits").optional().nullable(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  vehicleType: z.string().trim().optional(),
}).refine((data) => data.email || data.phone, {
  message: "Either email or phone number is required",
  path: ["email"],
});

export const updateAgentSchema = z.object({
  name: z.string().trim().min(2).optional(),
  vehicleType: z.string().trim().optional(),
  verificationStatus: z.enum(["PENDING", "VERIFIED", "REJECTED"]).optional(),
  availabilityStatus: z.enum(["OFFLINE", "ONLINE", "BUSY"]).optional(),
  isActive: z.boolean().optional(),
});

export const assignServiceAreaSchema = z.object({
  serviceAreaId: z.string().uuid("Invalid service area ID format"),
});
