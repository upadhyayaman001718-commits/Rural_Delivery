import { Request, Response, NextFunction } from "express";
import {
  getCollectionPoints,
  createCollectionPoint,
  getCollectionRequests,
  createCollectionRequest,
  updateCollectionRequestStatus,
  reassignCollectionPoint,
} from "./collection-points.service.js";
import {
  createCollectionPointSchema,
  createCollectionRequestSchema,
  updateCollectionRequestStatusSchema,
  reassignCollectionPointSchema,
  getCollectionPointsQuerySchema,
} from "./collection-points.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getCollectionPointsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const query = getCollectionPointsQuerySchema.parse(req.query);
    const points = await getCollectionPoints(query);
    return res.status(200).json({ success: true, data: points });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function createCollectionPointHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const validatedData = createCollectionPointSchema.parse(req.body);
    const point = await createCollectionPoint(validatedData);
    return res.status(201).json({ success: true, message: "Collection point created successfully", data: point });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function getCollectionRequestsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const requests = await getCollectionRequests(req.user.id, req.user.roles);
    return res.status(200).json({ success: true, data: requests });
  } catch (error) {
    next(error);
  }
}

export async function createCollectionRequestHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const validatedData = createCollectionRequestSchema.parse(req.body);
    const request = await createCollectionRequest(req.user.id, req.user.roles, validatedData);
    return res.status(201).json({ success: true, message: "Collection request created successfully", data: request });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function updateCollectionRequestStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const validatedData = updateCollectionRequestStatusSchema.parse(req.body);
    const updated = await updateCollectionRequestStatus(id, req.user.id, req.user.roles, validatedData);
    return res.status(200).json({ success: true, message: "Collection request status updated successfully", data: updated });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function reassignCollectionPointHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const validatedData = reassignCollectionPointSchema.parse(req.body);
    const updated = await reassignCollectionPoint(id, req.user.id, req.user.roles, validatedData);
    return res.status(200).json({ success: true, message: "Collection point reassigned successfully", data: updated });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}
