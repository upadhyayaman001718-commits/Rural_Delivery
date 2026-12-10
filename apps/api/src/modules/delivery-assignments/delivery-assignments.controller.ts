import { Request, Response, NextFunction } from "express";
import {
  getAssignments,
  createAssignment,
  updateAssignmentStatus,
  createDeliveryProof,
} from "./delivery-assignments.service.js";
import {
  createAssignmentSchema,
  updateAssignmentStatusSchema,
  createDeliveryProofSchema,
  getAssignmentsQuerySchema,
} from "./delivery-assignments.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getAssignmentsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const query = getAssignmentsQuerySchema.parse(req.query);
    const assignments = await getAssignments(req.user.id, req.user.roles, query);
    return res.status(200).json({ success: true, data: assignments });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function createAssignmentHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const validatedData = createAssignmentSchema.parse(req.body);
    const assignment = await createAssignment(req.user.id, validatedData);
    return res.status(201).json({ success: true, message: "Delivery assignment created successfully", data: assignment });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function updateAssignmentStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const validatedData = updateAssignmentStatusSchema.parse(req.body);
    const updated = await updateAssignmentStatus(id, req.user.id, req.user.roles, validatedData);
    return res.status(200).json({ success: true, message: "Assignment status updated successfully", data: updated });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function createDeliveryProofHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const validatedData = createDeliveryProofSchema.parse(req.body);
    const proof = await createDeliveryProof(id, req.user.id, req.user.roles, validatedData);
    return res.status(201).json({ success: true, message: "Delivery proof recorded successfully", data: proof });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}
