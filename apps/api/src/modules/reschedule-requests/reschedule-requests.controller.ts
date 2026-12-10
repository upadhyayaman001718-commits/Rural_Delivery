import { Request, Response, NextFunction } from "express";
import {
  getRescheduleRequests,
  createRescheduleRequest,
  reviewRescheduleRequest,
} from "./reschedule-requests.service.js";
import {
  createRescheduleRequestSchema,
  reviewRescheduleRequestSchema,
  getRescheduleQuerySchema,
} from "./reschedule-requests.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getRescheduleRequestsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const query = getRescheduleQuerySchema.parse(req.query);
    const requests = await getRescheduleRequests(req.user.id, req.user.roles, query);
    return res.status(200).json({ success: true, data: requests });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function createRescheduleRequestHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const validatedData = createRescheduleRequestSchema.parse(req.body);
    const request = await createRescheduleRequest(req.user.id, req.user.roles, validatedData);
    return res.status(201).json({ success: true, message: "Reschedule request submitted successfully", data: request });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function reviewRescheduleRequestHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const validatedData = reviewRescheduleRequestSchema.parse(req.body);
    const updated = await reviewRescheduleRequest(id, req.user.id, req.user.roles, validatedData);
    return res.status(200).json({ success: true, message: "Reschedule request reviewed successfully", data: updated });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}
