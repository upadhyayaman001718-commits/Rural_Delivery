import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  getRescheduleRequestsHandler,
  createRescheduleRequestHandler,
  reviewRescheduleRequestHandler,
} from "./reschedule-requests.controller.js";

const router = Router();

router.get("/", requireAuth, getRescheduleRequestsHandler);
router.post("/", requireAuth, createRescheduleRequestHandler);
router.patch("/:id/review", requireAuth, requireRole("ADMIN", "DELIVERY_AGENT"), reviewRescheduleRequestHandler);

export const rescheduleRequestRoutes = router;
