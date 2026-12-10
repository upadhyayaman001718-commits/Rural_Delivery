import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  getAgentAvailabilityHandler,
  createAgentAvailabilityHandler,
  deleteAgentAvailabilityHandler,
} from "./availability.controller.js";

const router = Router();

router.get("/", requireAuth, getAgentAvailabilityHandler);
router.post("/", requireAuth, requireRole("ADMIN", "DELIVERY_AGENT"), createAgentAvailabilityHandler);
router.delete("/:id", requireAuth, requireRole("ADMIN", "DELIVERY_AGENT"), deleteAgentAvailabilityHandler);

export const agentAvailabilityRoutes = router;
