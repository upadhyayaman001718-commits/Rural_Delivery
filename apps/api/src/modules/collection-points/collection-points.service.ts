import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import {
  createCollectionPointSchema,
  createCollectionRequestSchema,
  updateCollectionRequestStatusSchema,
  reassignCollectionPointSchema,
  getCollectionPointsQuerySchema,
} from "./collection-points.validation.js";

type CreatePointInput = z.infer<typeof createCollectionPointSchema>;
type CreateRequestInput = z.infer<typeof createCollectionRequestSchema>;
type UpdateStatusInput = z.infer<typeof updateCollectionRequestStatusSchema>;
type ReassignInput = z.infer<typeof reassignCollectionPointSchema>;
type GetQuery = z.infer<typeof getCollectionPointsQuerySchema>;

export async function getCollectionPoints(query: GetQuery) {
  return await prisma.collectionPoints.findMany({
    where: query.serviceAreaId ? { serviceAreaId: query.serviceAreaId } : undefined,
    include: {
      serviceArea: true,
      owner: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCollectionPoint(data: CreatePointInput) {
  const [owner, serviceArea] = await Promise.all([
    prisma.users.findUnique({ where: { id: data.ownerUserId } }),
    prisma.serviceAreas.findUnique({ where: { id: data.serviceAreaId } }),
  ]);

  if (!owner) throw Object.assign(new Error("Owner user not found"), { statusCode: 404 });
  if (!serviceArea) throw Object.assign(new Error("Service area not found"), { statusCode: 404 });

  return await prisma.collectionPoints.create({
    data: {
      shopName: data.shopName,
      ownerUserId: data.ownerUserId,
      serviceAreaId: data.serviceAreaId,
      houseNumber: data.houseNumber,
      village: data.village,
      district: data.district,
      state: data.state,
      pincode: data.pincode,
      latitude: data.latitude ?? null,
      longitude: data.longitude ?? null,
      contactPhone: data.contactPhone,
      operatingHours: data.operatingHours,
      holdingCapacity: data.holdingCapacity,
    },
    include: { serviceArea: true, owner: { select: { id: true, name: true } } },
  });
}


export async function getCollectionRequests(userId: string, roles: string[]) {
  const isAdminOrAgent =
    roles.includes("ADMIN") || roles.includes("DELIVERY_AGENT");

  let where: any;

  if (isAdminOrAgent) {
    where = undefined;
  } else if (roles.includes("COLLECTION_PARTNER")) {
    const ownedPoints = await prisma.collectionPoints.findMany({
      where: { ownerUserId: userId },
      select: { id: true },
    });

    where = {
      collectionPointId: {
        in: ownedPoints.map((point) => point.id),
      },
    };
  } else {
    where = { customerId: userId };
  }

  return await prisma.collectionPointRequests.findMany({
    where,
    include: {
      parcel: true,
      collectionPoint: true,
      customer: { select: { id: true, name: true, phone: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createCollectionRequest(userId: string, roles: string[], data: CreateRequestInput) {
  const [parcel, point] = await Promise.all([
    prisma.parcels.findUnique({ where: { id: data.parcelId } }),
    prisma.collectionPoints.findUnique({ where: { id: data.collectionPointId } }),
  ]);

  if (!parcel) throw Object.assign(new Error("Parcel not found"), { statusCode: 404 });
  if (!point) throw Object.assign(new Error("Collection point not found"), { statusCode: 404 });

  const isAdmin = roles.includes("ADMIN");
  if (!isAdmin && parcel.userId !== userId) {
    throw Object.assign(new Error("Forbidden. You do not own this parcel."), { statusCode: 403 });
  }

  // Check if active collection request already exists for this parcel
  const activeReq = await prisma.collectionPointRequests.findFirst({
    where: {
      parcelId: data.parcelId,
      status: { notIn: ["COLLECTED", "EXPIRED"] },
    },
  });

  if (activeReq) {
    throw Object.assign(new Error("Parcel already has an active collection arrangement."), { statusCode: 409 });
  }

  return await prisma.collectionPointRequests.create({
    data: {
      parcelId: data.parcelId,
      collectionPointId: data.collectionPointId,
      customerId: userId,
      status: "REQUESTED",
    },
    include: { parcel: true, collectionPoint: true },
  });
}

export async function updateCollectionRequestStatus(id: string, userId: string, roles: string[], data: UpdateStatusInput) {
  const request = await prisma.collectionPointRequests.findUnique({
    where: { id },
    include: { collectionPoint: true },
  });

  if (!request) throw Object.assign(new Error("Collection request not found"), { statusCode: 404 });

  const isAdmin = roles.includes("ADMIN");
  const isShopOwner = request.collectionPoint.ownerUserId === userId;

  if (!isAdmin && !isShopOwner) {
    throw Object.assign(new Error("Forbidden. Only admins or the collection point owner can update collection status."), { statusCode: 403 });
  }

  const updateData: any = { status: data.status };
  const now = new Date();

  if (data.status === "ACCEPTED" && !request.acceptedAt) {
    updateData.acceptedAt = now;
  }
  if (data.status === "PARCEL_RECEIVED" && !request.parcelReceivedAt) {
    updateData.parcelReceivedAt = now;
  }
  if (data.status === "READY_FOR_COLLECTION" && !request.readyForCollectionAt) {
    updateData.readyForCollectionAt = now;
    // Set holding expiry to 72 hours from ready for collection
    const expiry = new Date(now.getTime());
    expiry.setHours(expiry.getHours() + 72);
    updateData.holdingExpiryAt = expiry;
  }
  if (data.status === "COLLECTED" && !request.collectedAt) {
    updateData.collectedAt = now;
  }

  return await prisma.collectionPointRequests.update({
    where: { id },
    data: updateData,
    include: { parcel: true, collectionPoint: true },
  });
}

export async function reassignCollectionPoint(id: string, adminUserId: string, roles: string[], data: ReassignInput) {
  const request = await prisma.collectionPointRequests.findUnique({ where: { id } });
  if (!request) throw Object.assign(new Error("Collection request not found"), { statusCode: 404 });

  if (!roles.includes("ADMIN")) {
    throw Object.assign(new Error("Forbidden. Only admins can reassign collection points."), { statusCode: 403 });
  }

  const newPoint = await prisma.collectionPoints.findUnique({ where: { id: data.newCollectionPointId } });
  if (!newPoint) throw Object.assign(new Error("New collection point not found"), { statusCode: 404 });

  const oldPointId = request.collectionPointId;

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.collectionPointRequests.update({
      where: { id },
      data: {
        collectionPointId: data.newCollectionPointId,
        adminReassignedBy: adminUserId,
        reassignmentReason: data.reason,
      },
      include: { parcel: true, collectionPoint: true },
    });

    // Record operations audit log
    await tx.operationsAuditLogs.create({
      data: {
        actorUserId: adminUserId,
        parcelId: request.parcelId,
        actionType: "COLLECTION_POINT_CHANGED",
        previousValues: { collectionPointId: oldPointId },
        newValues: { collectionPointId: data.newCollectionPointId },
        reason: data.reason,
      },
    });

    return updated;
  });
}
