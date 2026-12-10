import { z } from "zod";

export const getServiceAreasSchema = z.object({
  district: z.string().trim().optional(),

  state: z.string().trim().optional(),

  pincodePrefix: z.string().trim().optional(),

  page: z.coerce.number().int().positive().default(1),

  limit: z.coerce.number().int().positive().max(100).default(10),
});

export const createServiceAreaSchema = z.object({
  name: z.string().trim().min(2, "Name is required"),
  district: z.string().trim().min(2, "District is required"),
  state: z.string().trim().min(2, "State is required"),
  pincodePrefix: z.string().trim().optional(),
});

export const updateServiceAreaSchema = createServiceAreaSchema.partial();
