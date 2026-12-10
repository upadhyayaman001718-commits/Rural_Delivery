import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  getAssignmentsHandler,
  createAssignmentHandler,
  updateAssignmentStatusHandler,
  createDeliveryProofHandler,
} from "./delivery-assignments.controller.js";

const router = Router();

router.get("/", requireAuth, getAssignmentsHandler);
router.post("/", requireAuth, requireRole("ADMIN"), createAssignmentHandler);
router.patch("/:id", requireAuth, requireRole("ADMIN", "DELIVERY_AGENT"), updateAssignmentStatusHandler);
router.post("/:id/proofs", requireAuth, requireRole("ADMIN", "DELIVERY_AGENT"), createDeliveryProofHandler);

export const deliveryAssignmentRoutes = router;
