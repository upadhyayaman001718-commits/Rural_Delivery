import { z } from "zod";

export const createAssignmentSchema = z.object({
  parcelId: z.string().uuid("Invalid parcel ID"),
  agentId: z.string().uuid("Invalid agent ID"),
  deliverySlotId: z.string().uuid("Invalid delivery slot ID").optional().nullable(),
  isLeadAgent: z.boolean().default(false),
  notes: z.string().trim().optional().nullable(),
});

export const updateAssignmentStatusSchema = z.object({
  status: z.enum(["ASSIGNED", "ACCEPTED", "COMPLETED", "REJECTED", "CANCELLED"]),
  notes: z.string().trim().optional().nullable(),
});

export const createDeliveryProofSchema = z.object({
  proofType: z.enum(["SIGNATURE", "PHOTO", "OTP", "ID_CHECK"]),
  proofUrl: z.string().url("Proof URL must be a valid URL"),
  metadata: z.any().optional().nullable(),
});

export const getAssignmentsQuerySchema = z.object({
  parcelId: z.string().uuid().optional(),
  agentId: z.string().uuid().optional(),
  status: z.enum(["ASSIGNED", "ACCEPTED", "COMPLETED", "REJECTED", "CANCELLED"]).optional(),
});
