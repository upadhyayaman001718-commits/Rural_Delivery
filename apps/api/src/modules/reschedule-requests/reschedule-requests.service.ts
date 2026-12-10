import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import {
  createRescheduleRequestSchema,
  reviewRescheduleRequestSchema,
  getRescheduleQuerySchema,
} from "./reschedule-requests.validation.js";

type CreateInput = z.infer<typeof createRescheduleRequestSchema>;
type ReviewInput = z.infer<typeof reviewRescheduleRequestSchema>;
type GetQuery = z.infer<typeof getRescheduleQuerySchema>;

export async function getRescheduleRequests(userId: string, roles: string[], query: GetQuery) {
  const { parcelId, status } = query;
  const isAdminOrAgent = roles.includes("ADMIN") || roles.includes("DELIVERY_AGENT");

  const where = {
    ...(parcelId && { parcelId }),
    ...(status && { status }),
    ...(!isAdminOrAgent && { requestedBy: userId }),
  };

  return await prisma.rescheduleRequests.findMany({
    where,
    include: {
      parcel: true,
      requester: { select: { id: true, name: true, phone: true } },
      reviewer: { select: { id: true, name: true } },
      originalSlot: { include: { template: true } },
      requestedSlot: { include: { template: true } },
      confirmedSlot: { include: { template: true } },
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function createRescheduleRequest(userId: string, roles: string[], data: CreateInput) {
  const parcel = await prisma.parcels.findUnique({ where: { id: data.parcelId } });
  if (!parcel) {
    throw Object.assign(new Error("Parcel not found"), { statusCode: 404 });
  }

  const isAdmin = roles.includes("ADMIN");
  if (!isAdmin && parcel.userId !== userId) {
    throw Object.assign(new Error("Forbidden. You do not own this parcel."), { statusCode: 403 });
  }

  return await prisma.rescheduleRequests.create({
    data: {
      parcelId: data.parcelId,
      requestedBy: userId,
      originalSlotId: data.originalSlotId ?? null,
      requestedSlotId: data.requestedSlotId,
      reason: data.reason ?? null,
      status: "PENDING",
    },
    include: {
      parcel: true,
      requester: { select: { id: true, name: true } },
      requestedSlot: { include: { template: true } },
    },
  });
}

export async function reviewRescheduleRequest(id: string, reviewerId: string, roles: string[], data: ReviewInput) {
  const request = await prisma.rescheduleRequests.findUnique({ where: { id } });
  if (!request) {
    throw Object.assign(new Error("Reschedule request not found"), { statusCode: 404 });
  }

  const isAdminOrAgent = roles.includes("ADMIN") || roles.includes("DELIVERY_AGENT");
  if (!isAdminOrAgent) {
    throw Object.assign(new Error("Forbidden. Only admins or agents can review reschedule requests."), { statusCode: 403 });
  }

  return await prisma.$transaction(async (tx) => {
    const updated = await tx.rescheduleRequests.update({
      where: { id },
      data: {
        status: data.status,
        confirmedSlotId: data.status === "APPROVED" ? (data.confirmedSlotId ?? request.requestedSlotId) : null,
        rejectionReason: data.status === "REJECTED" ? (data.rejectionReason ?? null) : null,
        reviewedBy: reviewerId,
        reviewedAt: new Date(),
      },
      include: {
        parcel: true,
        requester: { select: { id: true, name: true } },
        confirmedSlot: { include: { template: true } },
      },
    });

    if (data.status === "APPROVED" && updated.confirmedSlotId) {
      await tx.parcels.update({
        where: { id: request.parcelId },
        data: { currentStatus: "RESCHEDULED" },
      });
    }

    return updated;
  });
}
