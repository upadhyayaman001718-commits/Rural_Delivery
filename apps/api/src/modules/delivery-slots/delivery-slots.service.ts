import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { createSlotTemplateSchema, createDeliverySlotSchema, getDeliverySlotsQuerySchema } from "./delivery-slots.validation.js";

type CreateTemplateInput = z.infer<typeof createSlotTemplateSchema>;
type CreateSlotInput = z.infer<typeof createDeliverySlotSchema>;
type GetSlotsQuery = z.infer<typeof getDeliverySlotsQuerySchema>;

export async function getSlotTemplates(serviceAreaId?: string) {
  return await prisma.deliverySlotTemplates.findMany({
    where: serviceAreaId ? { serviceAreaId } : undefined,
    include: { serviceArea: true },
    orderBy: { startTime: "asc" },
  });
}

export async function createSlotTemplate(data: CreateTemplateInput) {
  const serviceArea = await prisma.serviceAreas.findUnique({ where: { id: data.serviceAreaId } });
  if (!serviceArea) {
    throw Object.assign(new Error("Service area not found"), { statusCode: 404 });
  }

  return await prisma.deliverySlotTemplates.create({
    data: {
      serviceAreaId: data.serviceAreaId,
      slotName: data.slotName,
      startTime: data.startTime,
      endTime: data.endTime,
    },
  });
}

export async function getDeliverySlots(query: GetSlotsQuery) {
  const { serviceAreaId, date } = query;

  return await prisma.deliverySlots.findMany({
    where: {
      ...(serviceAreaId && { serviceAreaId }),
      ...(date && {
        date: {
          gte: new Date(new Date(date).setHours(0, 0, 0, 0)),
          lte: new Date(new Date(date).setHours(23, 59, 59, 999)),
        },
      }),
    },
    include: {
      serviceArea: true,
      template: true,
    },
    orderBy: { date: "asc" },
  });
}

export async function createDeliverySlot(data: CreateSlotInput) {
  const [serviceArea, template] = await Promise.all([
    prisma.serviceAreas.findUnique({ where: { id: data.serviceAreaId } }),
    prisma.deliverySlotTemplates.findUnique({ where: { id: data.templateId } }),
  ]);

  if (!serviceArea) {
    throw Object.assign(new Error("Service area not found"), { statusCode: 404 });
  }
  if (!template || template.serviceAreaId !== data.serviceAreaId) {
    throw Object.assign(new Error("Invalid delivery slot template for this service area"), { statusCode: 400 });
  }

  return await prisma.deliverySlots.create({
    data: {
      serviceAreaId: data.serviceAreaId,
      templateId: data.templateId,
      date: data.date,
      capacity: data.capacity,
      reservedCapacity: 0,
    },
  });
}
