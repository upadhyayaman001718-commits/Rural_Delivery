import { Router } from "express";
import { requireAuth, requireRole } from "../auth/auth.middleware.js";
import { getAuditLogsHandler } from "./audit-logs.controller.js";

const router = Router();

router.get("/", requireAuth, requireRole("ADMIN"), getAuditLogsHandler);

export const auditLogRoutes = router;
