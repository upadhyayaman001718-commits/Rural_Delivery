import { Router } from "express";
import { requireAuth } from "../auth/auth.middleware.js";
import {
  getParcelsHandler,
  getParcelByIdHandler,
  createParcelHandler,
  updateParcelStatusHandler,
} from "./parcels.controller.js";

const router = Router();

router.get("/", requireAuth, getParcelsHandler);
router.post("/", requireAuth, createParcelHandler);
router.get("/:id", requireAuth, getParcelByIdHandler);
router.patch("/:id/status", requireAuth, updateParcelStatusHandler);

export const parcelRoutes = router;
