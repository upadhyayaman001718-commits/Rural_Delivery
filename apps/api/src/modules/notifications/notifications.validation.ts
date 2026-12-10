import { z } from "zod";

export const createNotificationSchema = z.object({
  userId: z.string().uuid("Invalid user ID"),
  parcelId: z.string().uuid("Invalid parcel ID").optional().nullable(),
  availabilityRequestId: z.string().uuid("Invalid availability request ID").optional().nullable(),
  title: z.string().trim().min(2, "Title is required"),
  message: z.string().trim().min(2, "Message is required"),
  type: z.enum(["DELIVERY_UPDATE", "AVAILABILITY_REMINDER", "RESCHEDULE_UPDATE", "GENERAL"]),
});
