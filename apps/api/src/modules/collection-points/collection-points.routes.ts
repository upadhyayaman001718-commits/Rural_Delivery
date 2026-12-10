import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  getCollectionPointsHandler,
  createCollectionPointHandler,
  getCollectionRequestsHandler,
  createCollectionRequestHandler,
  updateCollectionRequestStatusHandler,
  reassignCollectionPointHandler,
} from "./collection-points.controller.js";

const router = Router();

router.get("/", requireAuth, getCollectionPointsHandler);
router.post("/", requireAuth, requireRole("ADMIN", "COLLECTION_PARTNER"), createCollectionPointHandler);

router.get("/requests", requireAuth, getCollectionRequestsHandler);
router.post("/requests", requireAuth, createCollectionRequestHandler);
router.patch("/requests/:id/status", requireAuth, requireRole("ADMIN", "DELIVERY_AGENT", "COLLECTION_PARTNER"), updateCollectionRequestStatusHandler);
router.patch("/requests/:id/reassign", requireAuth, requireRole("ADMIN"), reassignCollectionPointHandler);

export const collectionPointRoutes = router;
