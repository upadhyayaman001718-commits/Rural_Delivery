import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import {
  createAssignmentSchema,
  updateAssignmentStatusSchema,
  createDeliveryProofSchema,
  getAssignmentsQuerySchema,
} from "./delivery-assignments.validation.js";

type CreateInput = z.infer<typeof createAssignmentSchema>;
type UpdateStatusInput = z.infer<typeof updateAssignmentStatusSchema>;
type CreateProofInput = z.infer<typeof createDeliveryProofSchema>;
type GetQuery = z.infer<typeof getAssignmentsQuerySchema>;

export async function getAssignments(userId: string, roles: string[], query: GetQuery) {
  const { parcelId, agentId, status } = query;
  const isAdmin = roles.includes("ADMIN");
  const isAgent = roles.includes("DELIVERY_AGENT");

  const targetAgentId = isAdmin && agentId ? agentId : (isAgent ? userId : undefined);

  const where = {
    ...(parcelId && { parcelId }),
    ...(targetAgentId && { agentId: targetAgentId }),
    ...(status && { status }),
  };

  return await prisma.deliveryAssignments.findMany({
    where,
    include: {
      parcel: { include: { address: true } },
      agent: { select: { id: true, name: true, phone: true } },
      deliverySlot: { include: { template: true } },
      proofs: true,
    },
    orderBy: { assignedAt: "desc" },
  });
}

export async function createAssignment(assignedByUserId: string, data: CreateInput) {
  const [parcel, agent] = await Promise.all([
    prisma.parcels.findUnique({ where: { id: data.parcelId } }),
    prisma.users.findUnique({ where: { id: data.agentId }, include: { agentProfile: true } }),
  ]);

  if (!parcel) {
    throw Object.assign(new Error("Parcel not found"), { statusCode: 404 });
  }
  if (!agent || !agent.agentProfile) {
    throw Object.assign(new Error("Delivery agent not found"), { statusCode: 404 });
  }

  if (data.deliverySlotId) {
    const slot = await prisma.deliverySlots.findUnique({ where: { id: data.deliverySlotId } });
    if (!slot) {
      throw Object.assign(new Error("Delivery slot not found"), { statusCode: 404 });
    }
  }

  // Determine attempt number (count existing assignments for this parcel + 1)
  const existingCount = await prisma.deliveryAssignments.count({
    where: { parcelId: data.parcelId },
  });

  return await prisma.deliveryAssignments.create({
    data: {
      parcelId: data.parcelId,
      agentId: data.agentId,
      deliverySlotId: data.deliverySlotId ?? null,
      assignedBy: assignedByUserId,
      status: "ASSIGNED",
      isLeadAgent: data.isLeadAgent,
      attemptNumber: existingCount + 1,
      notes: data.notes ?? null,
    },
    include: {
      parcel: true,
      agent: { select: { id: true, name: true, phone: true } },
      deliverySlot: true,
    },
  });
}

export async function updateAssignmentStatus(id: string, userId: string, roles: string[], data: UpdateStatusInput) {
  const assignment = await prisma.deliveryAssignments.findUnique({ where: { id } });
  if (!assignment) {
    throw Object.assign(new Error("Delivery assignment not found"), { statusCode: 404 });
  }

  const isAdmin = roles.includes("ADMIN");
  const isAssignedAgent = assignment.agentId === userId;

  if (!isAdmin && !isAssignedAgent) {
    throw Object.assign(new Error("Forbidden. You are not authorized to update this assignment."), { statusCode: 403 });
  }

  const updateData: any = {
    status: data.status,
    ...(data.notes !== undefined && { notes: data.notes }),
  };

  if (data.status === "ACCEPTED" && !assignment.acceptedAt) {
    updateData.acceptedAt = new Date();
  }
  if (data.status === "COMPLETED" && !assignment.completedAt) {
    updateData.completedAt = new Date();
  }

  return await prisma.deliveryAssignments.update({
    where: { id },
    data: updateData,
    include: { parcel: true, agent: { select: { id: true, name: true } }, proofs: true },
  });
}

export async function createDeliveryProof(assignmentId: string, userId: string, roles: string[], data: CreateProofInput) {
  const assignment = await prisma.deliveryAssignments.findUnique({ where: { id: assignmentId } });
  if (!assignment) {
    throw Object.assign(new Error("Delivery assignment not found"), { statusCode: 404 });
  }

  const isAdmin = roles.includes("ADMIN");
  const isAssignedAgent = assignment.agentId === userId;

  if (!isAdmin && !isAssignedAgent) {
    throw Object.assign(new Error("Forbidden. You cannot add proof to this assignment."), { statusCode: 403 });
  }

  return await prisma.deliveryProofs.create({
    data: {
      assignmentId,
      proofType: data.proofType,
      proofUrl: data.proofUrl,
      metadata: data.metadata ?? undefined,
    },
  });
}
