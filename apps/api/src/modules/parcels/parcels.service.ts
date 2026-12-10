import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { createParcelSchema, updateParcelStatusSchema, getParcelsQuerySchema } from "./parcels.validation.js";

type CreateParcelInput = z.infer<typeof createParcelSchema>;
type UpdateStatusInput = z.infer<typeof updateParcelStatusSchema>;
type GetParcelsQuery = z.infer<typeof getParcelsQuerySchema>;

export async function getParcels(userId: string, roles: string[], query: GetParcelsQuery) {
  const { page, limit, userId: queryUserId, courierProviderId, currentStatus } = query;
  const skip = (page - 1) * limit;

  const isAdminOrAgent = roles.includes("ADMIN") || roles.includes("DELIVERY_AGENT") || roles.includes("COLLECTION_PARTNER");
  const targetUserId = isAdminOrAgent && queryUserId ? queryUserId : (isAdminOrAgent ? undefined : userId);

  const where = {
    ...(targetUserId && { userId: targetUserId }),
    ...(courierProviderId && { courierProviderId }),
    ...(currentStatus && { currentStatus }),
  };

  const [parcels, total] = await Promise.all([
    prisma.parcels.findMany({
      where,
      skip,
      take: limit,
      include: {
        address: true,
        addressSnapshot: true,
        courierProviderRel: true,
        user: { select: { id: true, name: true, email: true, phone: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.parcels.count({ where }),
  ]);

  return {
    parcels,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getParcelById(id: string, userId: string, roles: string[]) {
  const parcel = await prisma.parcels.findUnique({
    where: { id },
    include: {
      address: true,
      addressSnapshot: true,
      courierProviderRel: true,
      events: { orderBy: { eventTime: "desc" } },
      assignments: { include: { agent: { select: { id: true, name: true, phone: true } } } },
      user: { select: { id: true, name: true, email: true, phone: true } },
    },
  });

  if (!parcel) {
    throw Object.assign(new Error("Parcel not found"), { statusCode: 404 });
  }

  const isAdminOrAgent = roles.includes("ADMIN") || roles.includes("DELIVERY_AGENT") || roles.includes("COLLECTION_PARTNER");
  if (!isAdminOrAgent && parcel.userId !== userId) {
    throw Object.assign(new Error("Forbidden. You do not own this parcel."), { statusCode: 403 });
  }

  return parcel;
}

export async function createParcel(currentUserId: string, roles: string[], data: CreateParcelInput) {
  const isAdmin = roles.includes("ADMIN");
  const targetUserId = isAdmin && data.userId ? data.userId : currentUserId;

  let addressSnapshotData = null;
  if (data.addressId) {
    const address = await prisma.addresses.findUnique({ where: { id: data.addressId } });
    if (!address) {
      throw Object.assign(new Error("Delivery address not found"), { statusCode: 404 });
    }
    addressSnapshotData = {
      sourceAddressId: address.id,
      recipientName: address.recipientName,
      phone: address.phone,
      houseNumber: address.houseNumber,
      village: address.village,
      district: address.district,
      state: address.state,
      pincode: address.pincode,
      latitude: address.latitude,
      longitude: address.longitude,
      digipin: address.digipin,
      landmark: address.landmark,
      directions: address.directions,
    };
  }

  return await prisma.$transaction(async (tx) => {
    const parcel = await tx.parcels.create({
      data: {
        userId: targetUserId,
        addressId: data.addressId ?? null,
        courierProviderId: data.courierProviderId ?? null,
        platform: data.platform,
        courierProvider: data.courierProvider,
        externalOrderId: data.externalOrderId ?? null,
        trackingId: data.trackingId ?? null,
        productName: data.productName ?? null,
        productImageUrl: data.productImageUrl ?? null,
        price: data.price ?? null,
        currency: data.currency ?? "INR",
        orderDate: data.orderDate ?? null,
        expectedDeliveryAt: data.expectedDeliveryAt ?? null,
        currentStatus: "CREATED",
      },
    });

    if (addressSnapshotData) {
      await tx.parcelAddressSnapshots.create({
        data: {
          parcelId: parcel.id,
          ...addressSnapshotData,
        },
      });
    }

    await tx.parcelEvents.create({
      data: {
        parcelId: parcel.id,
        status: "CREATED",
        source: "SYSTEM",
        description: "Parcel record created successfully.",
        eventTime: new Date(),
        actorUserId: currentUserId,
      },
    });

    return await tx.parcels.findUnique({
      where: { id: parcel.id },
      include: { addressSnapshot: true, events: true },
    });
  });
}

export async function updateParcelStatus(id: string, actorUserId: string, roles: string[], data: UpdateStatusInput) {
  const parcel = await getParcelById(id, actorUserId, roles);

  const isAdminOrAgent = roles.includes("ADMIN") || roles.includes("DELIVERY_AGENT");
  if (!isAdminOrAgent) {
    throw Object.assign(new Error("Forbidden. Only admins or agents can update parcel status."), { statusCode: 403 });
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.parcels.update({
      where: { id },
      data: { currentStatus: data.status },
    });

    await tx.parcelEvents.create({
      data: {
        parcelId: id,
        status: data.status,
        source: data.source,
        description: data.description,
        eventTime: new Date(),
        actorUserId,
        externalEventId: data.externalEventId ?? null,
        metadata: data.metadata ?? undefined,
      },
    });

    return updated;
  });
}
