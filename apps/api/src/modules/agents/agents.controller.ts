import { Request, Response, NextFunction } from "express";
import {
  getAgents,
  getAgentById,
  createAgent,
  updateAgent,
  getAgentServiceAreas,
  assignAgentToServiceArea,
  removeAgentFromServiceArea,
} from "./agents.service.js";
import {
  getAgentsQuerySchema,
  createAgentSchema,
  updateAgentSchema,
  assignServiceAreaSchema,
} from "./agents.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

function getServiceAreaIdParam(req: Request): string {
  const rawId = req.params.serviceAreaId;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getAgentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const query = getAgentsQuerySchema.parse(req.query);
    const result = await getAgents(query);
    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getAgentByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getIdParam(req);
    if (req.user && !req.user.roles.includes("ADMIN") && req.user.id !== id) {
      return res.status(403).json({ success: false, error: { message: "Forbidden", status: 403 } });
    }
    const agent = await getAgentById(id);
    return res.status(200).json({ success: true, data: agent });
  } catch (error) {
    next(error);
  }
}

export async function createAgentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = createAgentSchema.parse(req.body);
    const agent = await createAgent(data);
    return res.status(201).json({ success: true, message: "Delivery agent onboarded successfully", data: agent });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function updateAgentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getIdParam(req);
    if (req.user && !req.user.roles.includes("ADMIN") && req.user.id !== id) {
      return res.status(403).json({ success: false, error: { message: "Forbidden", status: 403 } });
    }
    const data = updateAgentSchema.parse(req.body);
    const updated = await updateAgent(id, data);
    return res.status(200).json({ success: true, message: "Agent updated successfully", data: updated });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function getAgentServiceAreasHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getIdParam(req);
    if (req.user && !req.user.roles.includes("ADMIN") && req.user.id !== id) {
      return res.status(403).json({ success: false, error: { message: "Forbidden", status: 403 } });
    }
    const serviceAreas = await getAgentServiceAreas(id);
    return res.status(200).json({ success: true, data: serviceAreas });
  } catch (error) {
    next(error);
  }
}

export async function assignAgentServiceAreaHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getIdParam(req);
    const { serviceAreaId } = assignServiceAreaSchema.parse(req.body);
    const serviceAreas = await assignAgentToServiceArea(id, serviceAreaId);
    return res.status(200).json({ success: true, message: "Agent assigned to service area successfully", data: serviceAreas });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function removeAgentServiceAreaHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const id = getIdParam(req);
    const serviceAreaId = getServiceAreaIdParam(req);
    const serviceAreas = await removeAgentFromServiceArea(id, serviceAreaId);
    return res.status(200).json({ success: true, message: "Agent removed from service area successfully", data: serviceAreas });
  } catch (error) {
    next(error);
  }
}
