import { Router } from "express";
import { requireAuth } from "../auth/auth.middleware.js";
import {
  getAddressesHandler,
  getAddressByIdHandler,
  createAddressHandler,
  updateAddressHandler,
  deleteAddressHandler,
} from "./addresses.controller.js";

const router = Router();

router.get("/", requireAuth, getAddressesHandler);
router.post("/", requireAuth, createAddressHandler);
router.get("/:id", requireAuth, getAddressByIdHandler);
router.patch("/:id", requireAuth, updateAddressHandler);
router.delete("/:id", requireAuth, deleteAddressHandler);

export const addressRoutes = router;
