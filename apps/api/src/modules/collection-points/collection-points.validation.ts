import { z } from "zod";

export const createCollectionPointSchema = z.object({
  shopName: z.string().trim().min(2, "Shop name is required"),
  ownerUserId: z.string().uuid("Invalid owner user ID"),
  serviceAreaId: z.string().uuid("Invalid service area ID"),
  houseNumber: z.string().trim().min(1, "House number is required"),
  village: z.string().trim().min(1, "Village/locality is required"),
  district: z.string().trim().min(2, "District is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z.string().trim().min(6, "Pincode is required"),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  contactPhone: z.string().trim().min(10, "Contact phone is required"),
  operatingHours: z.string().trim().min(2, "Operating hours are required"),
  holdingCapacity: z.coerce.number().int().positive().default(20),
});

export const createCollectionRequestSchema = z.object({
  parcelId: z.string().uuid("Invalid parcel ID"),
  collectionPointId: z.string().uuid("Invalid collection point ID"),
});

export const updateCollectionRequestStatusSchema = z.object({
  status: z.enum([
    "ACCEPTED",
    "PARCEL_RECEIVED",
    "READY_FOR_COLLECTION",
    "COLLECTED",
    "EXPIRED",
    "ESCALATED",
  ]),
});

export const reassignCollectionPointSchema = z.object({
  newCollectionPointId: z.string().uuid("Invalid new collection point ID"),
  reason: z.string().trim().min(5, "Reassignment reason is required"),
});

export const getCollectionPointsQuerySchema = z.object({
  serviceAreaId: z.string().uuid().optional(),
});
