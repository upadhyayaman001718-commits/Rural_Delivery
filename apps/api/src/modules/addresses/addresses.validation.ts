import { z } from "zod";

export const createAddressSchema = z.object({
  label: z.string().trim().optional().nullable(),
  recipientName: z.string().trim().min(2, "Recipient name is required"),
  phone: z.string().trim().min(10, "Phone number must be at least 10 digits"),
  houseNumber: z.string().trim().min(1, "House number is required"),
  village: z.string().trim().min(1, "Village/locality is required"),
  district: z.string().trim().min(2, "District is required"),
  state: z.string().trim().min(2, "State is required"),
  pincode: z.string().trim().min(6, "Pincode is required"),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  digipin: z.string().trim().optional().nullable(),
  landmark: z.string().trim().optional().nullable(),
  directions: z.string().trim().optional().nullable(),
  isDefault: z.boolean().default(false),
  serviceAreaId: z.string().uuid().optional().nullable(),
});

export const updateAddressSchema = createAddressSchema.partial();
