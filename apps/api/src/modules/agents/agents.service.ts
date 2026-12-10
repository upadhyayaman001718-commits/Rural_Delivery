import argon2 from "argon2";
import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { getAgentsQuerySchema, createAgentSchema, updateAgentSchema, assignServiceAreaSchema } from "./agents.validation.js";

type GetAgentsQuery = z.infer<typeof getAgentsQuerySchema>;

export async function getAgents(query: GetAgentsQuery) {
  const { page, limit, verificationStatus, availabilityStatus } = query;
  const skip = (page - 1) * limit;

  const agentProfileFilter = {
    ...(verificationStatus && { verificationStatus }),
    ...(availabilityStatus && { availabilityStatus }),
  };

  const where = {
    agentProfile: Object.keys(agentProfileFilter).length > 0 ? agentProfileFilter : { isNot: null },
  };

  const [agents, total] = await Promise.all([
    prisma.users.findMany({
      where,
      skip,
      take: limit,
      include: {
        agentProfile: true,
        agentServiceAreas: {
          include: {
            serviceArea: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.users.count({ where }),
  ]);

  const sanitizedAgents = agents.map((agent) => ({
    id: agent.id,
    name: agent.name,
    email: agent.email,
    phone: agent.phone,
    isActive: agent.isActive,
    vehicleType: agent.agentProfile?.vehicleType ?? null,
    verificationStatus: agent.agentProfile?.verificationStatus ?? null,
    availabilityStatus: agent.agentProfile?.availabilityStatus ?? null,
    serviceAreas: agent.agentServiceAreas.map((asa: any) => asa.serviceArea),
    createdAt: agent.createdAt,
  }));

  return {
    agents: sanitizedAgents,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getAgentById(id: string) {
  const agent = await prisma.users.findUnique({
    where: { id },
    include: {
      agentProfile: true,
      agentServiceAreas: {
        include: {
          serviceArea: true,
        },
      },
    },
  });

  if (!agent || !agent.agentProfile) {
    throw Object.assign(new Error("Delivery agent not found"), { statusCode: 404 });
  }

  return {
    id: agent.id,
    name: agent.name,
    email: agent.email,
    phone: agent.phone,
    isActive: agent.isActive,
    vehicleType: agent.agentProfile.vehicleType,
    verificationStatus: agent.agentProfile.verificationStatus,
    availabilityStatus: agent.agentProfile.availabilityStatus,
    serviceAreas: agent.agentServiceAreas.map((asa: any) => asa.serviceArea),
    createdAt: agent.createdAt,
    updatedAt: agent.updatedAt,
  };
}

type CreateAgentInput = z.infer<typeof createAgentSchema>;

export async function createAgent(data: CreateAgentInput) {
  const email = data.email ? data.email.toLowerCase().trim() : null;
  const phone = data.phone ? data.phone.trim() : null;

  // Check existing
  if (email || phone) {
    const existing = await prisma.users.findFirst({
      where: {
        OR: [
          ...(email ? [{ email }] : []),
          ...(phone ? [{ phone }] : []),
        ],
      },
    });
    if (existing) {
      throw Object.assign(new Error("User with this email or phone already exists"), { statusCode: 409 });
    }
  }

  // Verify DELIVERY_AGENT role exists
  const agentRole = await prisma.roles.findUnique({
    where: { name: "DELIVERY_AGENT" },
  });

  if (!agentRole) {
    throw Object.assign(new Error("Server configuration error: DELIVERY_AGENT role not seeded"), { statusCode: 500 });
  }

  const passwordHash = await argon2.hash(data.password, { type: argon2.argon2id });

  const agent = await prisma.$transaction(async (tx) => {
    const newUser = await tx.users.create({
      data: {
        name: data.name.trim(),
        email,
        phone,
        passwordHash,
      },
    });

    await tx.agentProfiles.create({
      data: {
        userId: newUser.id,
        vehicleType: data.vehicleType ? data.vehicleType.trim() : null,
        verificationStatus: "PENDING",
        availabilityStatus: "OFFLINE",
      },
    });

    await tx.userRoles.create({
      data: {
        userId: newUser.id,
        roleId: agentRole.id,
      },
    });

    return newUser;
  });

  return getAgentById(agent.id);
}

type UpdateAgentInput = z.infer<typeof updateAgentSchema>;

export async function updateAgent(id: string, data: UpdateAgentInput) {
  await getAgentById(id); // Ensures agent exists

  const { name, vehicleType, verificationStatus, availabilityStatus, isActive } = data;

  await prisma.$transaction(async (tx) => {
    if (name !== undefined || isActive !== undefined) {
      await tx.users.update({
        where: { id },
        data: {
          ...(name !== undefined && { name: name.trim() }),
          ...(isActive !== undefined && { isActive }),
        },
      });
    }

    if (vehicleType !== undefined || verificationStatus !== undefined || availabilityStatus !== undefined) {
      await tx.agentProfiles.update({
        where: { userId: id },
        data: {
          ...(vehicleType !== undefined && { vehicleType: vehicleType.trim() }),
          ...(verificationStatus !== undefined && { verificationStatus }),
          ...(availabilityStatus !== undefined && { availabilityStatus }),
        },
      });
    }
  });

  return getAgentById(id);
}

export async function getAgentServiceAreas(agentId: string) {
  await getAgentById(agentId);

  const assignments = await prisma.agentServiceAreas.findMany({
    where: { agentId },
    include: { serviceArea: true },
  });

  return assignments.map((a) => a.serviceArea);
}

export async function assignAgentToServiceArea(agentId: string, serviceAreaId: string) {
  await getAgentById(agentId);

  const serviceArea = await prisma.serviceAreas.findUnique({
    where: { id: serviceAreaId },
  });

  if (!serviceArea) {
    throw Object.assign(new Error("Service area not found"), { statusCode: 404 });
  }

  try {
    await prisma.agentServiceAreas.create({
      data: {
        agentId,
        serviceAreaId,
      },
    });
  } catch (error: any) {
    if (error.code === "P2002") {
      throw Object.assign(new Error("Agent is already assigned to this service area"), { statusCode: 409 });
    }
    throw error;
  }

  return getAgentServiceAreas(agentId);
}

export async function removeAgentFromServiceArea(agentId: string, serviceAreaId: string) {
  await getAgentById(agentId);

  const assignment = await prisma.agentServiceAreas.findUnique({
    where: {
      agentId_serviceAreaId: {
        agentId,
        serviceAreaId,
      },
    },
  });

  if (!assignment) {
    throw Object.assign(new Error("Agent assignment to this service area not found"), { statusCode: 404 });
  }

  await prisma.agentServiceAreas.delete({
    where: {
      agentId_serviceAreaId: {
        agentId,
        serviceAreaId,
      },
    },
  });

  return getAgentServiceAreas(agentId);
}
