import { Request, Response, NextFunction } from "express";
import {
  getAgentAvailabilityRecords,
  createAgentAvailability,
  deleteAgentAvailability,
} from "./availability.service.js";
import {
  createAgentAvailabilitySchema,
  getAgentAvailabilityQuerySchema,
} from "./availability.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getAgentAvailabilityHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const isAdmin = req.user.roles.includes("ADMIN") || req.user.roles.includes("DELIVERY_AGENT");
    const query = getAgentAvailabilityQuerySchema.parse(req.query);
    const records = await getAgentAvailabilityRecords(req.user.id, isAdmin, query.agentId, query.serviceAreaId);
    return res.status(200).json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
}

export async function createAgentAvailabilityHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const isAdmin = req.user.roles.includes("ADMIN");
    const validatedData = createAgentAvailabilitySchema.parse(req.body);
    const record = await createAgentAvailability(req.user.id, isAdmin, validatedData);
    return res.status(201).json({ success: true, message: "Agent availability set successfully", data: record });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function deleteAgentAvailabilityHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const isAdmin = req.user.roles.includes("ADMIN");
    await deleteAgentAvailability(id, req.user.id, isAdmin);
    return res.status(200).json({ success: true, message: "Availability record deleted successfully" });
  } catch (error) {
    next(error);
  }
}
