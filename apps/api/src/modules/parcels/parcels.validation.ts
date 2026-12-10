import { z } from "zod";

export const createParcelSchema = z.object({
  userId: z.string().uuid().optional(), // Admin can create for user, customers create for themselves
  addressId: z.string().uuid().optional().nullable(),
  courierProviderId: z.string().uuid().optional().nullable(),
  platform: z.string().trim().min(2, "Platform (e.g. Flipkart) is required"),
  courierProvider: z.string().trim().min(2, "Courier provider name is required"),
  externalOrderId: z.string().trim().optional().nullable(),
  trackingId: z.string().trim().optional().nullable(),
  productName: z.string().trim().optional().nullable(),
  productImageUrl: z.string().url().optional().nullable(),
  price: z.coerce.number().optional().nullable(),
  currency: z.string().trim().default("INR"),
  orderDate: z.coerce.date().optional().nullable(),
  expectedDeliveryAt: z.coerce.date().optional().nullable(),
});

export const updateParcelStatusSchema = z.object({
  status: z.enum([
    "CREATED",
    "IMPORT_SYNCED",
    "HUB_RECEIVED",
    "SORTED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "FAILED_ATTEMPT",
    "RESCHEDULED",
    "RETURNED",
    "CANCELLED",
  ]),
  description: z.string().trim().min(2, "Event description is required"),
  source: z.string().trim().default("SYSTEM"),
  externalEventId: z.string().trim().optional().nullable(),
  metadata: z.any().optional().nullable(),
});

export const getParcelsQuerySchema = z.object({
  userId: z.string().uuid().optional(),
  courierProviderId: z.string().uuid().optional(),
  currentStatus: z.enum([
    "CREATED",
    "IMPORT_SYNCED",
    "HUB_RECEIVED",
    "SORTED",
    "OUT_FOR_DELIVERY",
    "DELIVERED",
    "FAILED_ATTEMPT",
    "RESCHEDULED",
    "RETURNED",
    "CANCELLED",
  ]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
});
