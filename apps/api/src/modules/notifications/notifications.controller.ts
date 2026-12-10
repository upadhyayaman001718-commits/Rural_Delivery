import { Request, Response, NextFunction } from "express";
import { getNotifications, markNotificationAsRead, createNotification } from "./notifications.service.js";
import { createNotificationSchema } from "./notifications.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getNotificationsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const isAdmin = req.user.roles.includes("ADMIN");
    const notifications = await getNotifications(req.user.id, isAdmin);
    return res.status(200).json({ success: true, data: notifications });
  } catch (error) {
    next(error);
  }
}

export async function markNotificationAsReadHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const isAdmin = req.user.roles.includes("ADMIN");
    const updated = await markNotificationAsRead(id, req.user.id, isAdmin);
    return res.status(200).json({ success: true, message: "Notification marked as read", data: updated });
  } catch (error) {
    next(error);
  }
}

export async function createNotificationHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const validatedData = createNotificationSchema.parse(req.body);
    const notification = await createNotification(validatedData);
    return res.status(201).json({ success: true, message: "Notification created successfully", data: notification });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}
