import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import {
  getSlotTemplatesHandler,
  createSlotTemplateHandler,
  getDeliverySlotsHandler,
  createDeliverySlotHandler,
} from "./delivery-slots.controller.js";

const router = Router();

router.get("/templates", requireAuth, getSlotTemplatesHandler);
router.post("/templates", requireAuth, requireRole("ADMIN"), createSlotTemplateHandler);

router.get("/", requireAuth, getDeliverySlotsHandler);
router.post("/", requireAuth, requireRole("ADMIN"), createDeliverySlotHandler);

export const deliverySlotRoutes = router;
