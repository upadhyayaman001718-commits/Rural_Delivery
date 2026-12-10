import { z } from "zod";

export const getAuditLogsQuerySchema = z.object({
  actorUserId: z.string().uuid().optional(),
  parcelId: z.string().uuid().optional(),
  actionType: z.enum([
    "PARCEL_CREATED",
    "STATUS_CHANGED",
    "COLLECTION_POINT_CHANGED",
    "ASSIGNMENT_UPDATED",
    "RESCHEDULED",
    "POLICY_UPDATED",
  ]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});
