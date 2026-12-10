import { z } from "zod";

export const createRescheduleRequestSchema = z.object({
  parcelId: z.string().uuid("Invalid parcel ID"),
  originalSlotId: z.string().uuid("Invalid slot ID").optional().nullable(),
  requestedSlotId: z.string().uuid("Invalid slot ID"),
  reason: z.string().trim().optional().nullable(),
});

export const reviewRescheduleRequestSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  confirmedSlotId: z.string().uuid("Invalid confirmed slot ID").optional().nullable(),
  rejectionReason: z.string().trim().optional().nullable(),
});

export const getRescheduleQuerySchema = z.object({
  parcelId: z.string().uuid().optional(),
  status: z.enum(["PENDING", "APPROVED", "REJECTED"]).optional(),
});
