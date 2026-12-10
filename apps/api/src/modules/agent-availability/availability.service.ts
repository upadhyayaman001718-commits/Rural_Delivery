import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { createAgentAvailabilitySchema } from "./availability.validation.js";

type CreateInput = z.infer<typeof createAgentAvailabilitySchema>;

export async function getAgentAvailabilityRecords(userId: string, isAdmin: boolean, queryAgentId?: string, queryServiceAreaId?: string) {
  const targetAgentId = isAdmin && queryAgentId ? queryAgentId : (isAdmin ? undefined : userId);

  return await prisma.agentAvailability.findMany({
    where: {
      ...(targetAgentId && { agentId: targetAgentId }),
      ...(queryServiceAreaId && { serviceAreaId: queryServiceAreaId }),
    },
    include: {
      serviceArea: true,
      agent: {
        select: { id: true, name: true, email: true, phone: true },
      },
    },
    orderBy: { startAt: "asc" },
  });
}

export async function createAgentAvailability(userId: string, isAdmin: boolean, data: CreateInput) {
  const targetAgentId = isAdmin && data.agentId ? data.agentId : userId;

  // Verify service area exists
  const serviceArea = await prisma.serviceAreas.findUnique({
    where: { id: data.serviceAreaId },
  });
  if (!serviceArea) {
    throw Object.assign(new Error("Service area not found"), { statusCode: 404 });
  }

  return await prisma.agentAvailability.create({
    data: {
      agentId: targetAgentId,
      serviceAreaId: data.serviceAreaId,
      status: data.status,
      startAt: data.startAt,
      endAt: data.endAt,
    },
  });
}

export async function deleteAgentAvailability(id: string, userId: string, isAdmin: boolean) {
  const record = await prisma.agentAvailability.findUnique({
    where: { id },
  });

  if (!record) {
    throw Object.assign(new Error("Availability record not found"), { statusCode: 404 });
  }

  if (!isAdmin && record.agentId !== userId) {
    throw Object.assign(new Error("Forbidden. You do not own this availability record."), { statusCode: 403 });
  }

  return await prisma.agentAvailability.delete({
    where: { id },
  });
}
