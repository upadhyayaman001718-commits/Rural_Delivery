import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import { createServiceAreaHandler, getServiceAreasHandler } from "./service-areas.controller.js";

const router = Router();

router.get("/", requireAuth, getServiceAreasHandler);

router.post("/", requireAuth, requireRole("ADMIN"), createServiceAreaHandler);

export const serviceAreasRoutes = router;