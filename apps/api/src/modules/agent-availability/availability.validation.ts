import { z } from "zod";

export const createAgentAvailabilitySchema = z.object({
  agentId: z.string().uuid().optional(), // Admin can specify agentId, agents default to req.user.id
  serviceAreaId: z.string().uuid("Invalid service area ID"),
  status: z.enum(["OFFLINE", "ONLINE", "BUSY"]).default("ONLINE"),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
}).refine((data) => data.endAt > data.startAt, {
  message: "endAt must be after startAt",
  path: ["endAt"],
});

export const getAgentAvailabilityQuerySchema = z.object({
  agentId: z.string().uuid().optional(),
  serviceAreaId: z.string().uuid().optional(),
});
