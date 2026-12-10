import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  getNotificationsHandler,
  markNotificationAsReadHandler,
  createNotificationHandler,
} from "./notifications.controller.js";

const router = Router();

router.get("/", requireAuth, getNotificationsHandler);
router.patch("/:id/read", requireAuth, markNotificationAsReadHandler);
router.post("/", requireAuth, requireRole("ADMIN"), createNotificationHandler);

export const notificationRoutes = router;
