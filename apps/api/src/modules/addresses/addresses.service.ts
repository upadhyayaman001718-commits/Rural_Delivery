import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { createAddressSchema, updateAddressSchema } from "./addresses.validation.js";

type CreateAddressInput = z.infer<typeof createAddressSchema>;
type UpdateAddressInput = z.infer<typeof updateAddressSchema>;

export async function getAddresses(userId: string, isAdmin: boolean, queryUserId?: string) {
  const targetUserId = isAdmin && queryUserId ? queryUserId : userId;

  return await prisma.addresses.findMany({
    where: { userId: targetUserId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getAddressById(id: string, userId: string, isAdmin: boolean) {
  const address = await prisma.addresses.findUnique({
    where: { id },
  });

  if (!address) {
    throw Object.assign(new Error("Address not found"), { statusCode: 404 });
  }

  if (!isAdmin && address.userId !== userId) {
    throw Object.assign(new Error("Forbidden. You do not own this address."), { statusCode: 403 });
  }

  return address;
}

export async function createAddress(userId: string, data: CreateAddressInput) {
  // If isDefault is true, unset other default addresses for this user
  if (data.isDefault) {
    await prisma.addresses.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });
  }

  return await prisma.addresses.create({
    data: {
      userId,
      label: data.label,
      recipientName: data.recipientName,
      phone: data.phone,
      houseNumber: data.houseNumber,
      village: data.village,
      district: data.district,
      state: data.state,
      pincode: data.pincode,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      digipin: data.digipin,
      landmark: data.landmark,
      directions: data.directions,
      isDefault: data.isDefault,
      serviceAreaId: data.serviceAreaId ?? null,
    },
  });
}

export async function updateAddress(id: string, userId: string, isAdmin: boolean, data: UpdateAddressInput) {
  await getAddressById(id, userId, isAdmin);

  if (data.isDefault) {
    await prisma.addresses.updateMany({
      where: { userId, isDefault: true, id: { not: id } },
      data: { isDefault: false },
    });
  }

  return await prisma.addresses.update({
    where: { id },
    data,
  });
}

export async function deleteAddress(id: string, userId: string, isAdmin: boolean) {
  await getAddressById(id, userId, isAdmin);

  return await prisma.addresses.delete({
    where: { id },
  });
}
