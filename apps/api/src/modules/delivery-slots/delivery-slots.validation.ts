import { z } from "zod";

export const createSlotTemplateSchema = z.object({
  serviceAreaId: z.string().uuid("Invalid service area ID"),
  slotName: z.string().trim().min(2, "Slot name is required (e.g. Morning)"),
  startTime: z.string().trim().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "Start time must be HH:MM format"),
  endTime: z.string().trim().regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "End time must be HH:MM format"),
});

export const createDeliverySlotSchema = z.object({
  serviceAreaId: z.string().uuid("Invalid service area ID"),
  templateId: z.string().uuid("Invalid template ID"),
  date: z.coerce.date(),
  capacity: z.coerce.number().int().positive().default(50),
});

export const getDeliverySlotsQuerySchema = z.object({
  serviceAreaId: z.string().uuid().optional(),
  date: z.coerce.date().optional(),
});
