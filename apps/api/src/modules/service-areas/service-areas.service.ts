import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { getServiceAreasSchema, createServiceAreaSchema, updateServiceAreaSchema } from "./service-areas.validation.js";

type GetServiceAreasInput = z.infer<typeof getServiceAreasSchema>;

export async function getServiceAreas(query: GetServiceAreasInput) {
  const { page, limit, district, state, pincodePrefix } = query;

  const skip = (page - 1) * limit;

  const where = {
    ...(district && {
      district: {
        contains: district,
        mode: "insensitive" as const,
      },
    }),

    ...(state && {
      state: {
        contains: state,
        mode: "insensitive" as const,
      },
    }),

    ...(pincodePrefix && {
      pincodePrefix,
    }),
  };

  const [serviceAreas, total] = await Promise.all([
    prisma.serviceAreas.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    }),

    prisma.serviceAreas.count({ where }),
  ]);

  return {
    serviceAreas,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getServiceAreaById(id: string) {
  const serviceArea = await prisma.serviceAreas.findUnique({
    where: { id },
  });

  if (!serviceArea) {
    throw Object.assign(new Error("Service area not found"), { statusCode: 404 });
  }

  return serviceArea;
}

type CreateServiceAreaInput = z.infer<typeof createServiceAreaSchema>;

export async function createServiceArea(data: CreateServiceAreaInput) {
  return await prisma.serviceAreas.create({
    data: {
      name: data.name,
      district: data.district,
      state: data.state,
      pincodePrefix: data.pincodePrefix,
    },
  });
}

type UpdateServiceAreaInput = z.infer<typeof updateServiceAreaSchema>;

export async function updateServiceArea(id: string, data: UpdateServiceAreaInput) {
  // Ensure the service area exists first (throws 404 if not found)
  await getServiceAreaById(id);

  return await prisma.serviceAreas.update({
    where: { id },
    data,
  });
}
