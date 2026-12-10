import { prisma } from "@rural-delivery/database";
import { z } from "zod";
import { createNotificationSchema } from "./notifications.validation.js";

type CreateInput = z.infer<typeof createNotificationSchema>;

export async function getNotifications(userId: string, isAdmin: boolean) {
  return await prisma.notifications.findMany({
    where: !isAdmin ? { userId } : undefined,
    orderBy: { createdAt: "desc" },
  });
}

export async function markNotificationAsRead(id: string, userId: string, isAdmin: boolean) {
  const notification = await prisma.notifications.findUnique({ where: { id } });
  if (!notification) throw Object.assign(new Error("Notification not found"), { statusCode: 404 });

  if (!isAdmin && notification.userId !== userId) {
    throw Object.assign(new Error("Forbidden. You do not own this notification."), { statusCode: 403 });
  }

  return await prisma.notifications.update({
    where: { id },
    data: { readAt: new Date() },
  });
}

export async function createNotification(data: CreateInput) {
  return await prisma.notifications.create({
    data: {
      userId: data.userId,
      parcelId: data.parcelId ?? null,
      availabilityRequestId: data.availabilityRequestId ?? null,
      title: data.title,
      message: data.message,
      type: data.type,
    },
  });
}
