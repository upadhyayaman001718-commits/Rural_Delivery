import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  getAgentsHandler,
  getAgentByIdHandler,
  createAgentHandler,
  updateAgentHandler,
  getAgentServiceAreasHandler,
  assignAgentServiceAreaHandler,
  removeAgentServiceAreaHandler,
} from "./agents.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("ADMIN"), getAgentsHandler);
router.post("/", requireAuth, requireRole("ADMIN"), createAgentHandler);
router.get("/:id", requireAuth, getAgentByIdHandler);
router.patch("/:id", requireAuth, updateAgentHandler);

router.get("/:id/service-areas", requireAuth, getAgentServiceAreasHandler);
router.post("/:id/service-areas", requireAuth, requireRole("ADMIN"), assignAgentServiceAreaHandler);
router.delete("/:id/service-areas/:serviceAreaId", requireAuth, requireRole("ADMIN"), removeAgentServiceAreaHandler);

export const agentRoutes = router;
