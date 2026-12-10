import { Request, Response, NextFunction } from "express";
import {
  getParcels,
  getParcelById,
  createParcel,
  updateParcelStatus,
} from "./parcels.service.js";
import {
  createParcelSchema,
  updateParcelStatusSchema,
  getParcelsQuerySchema,
} from "./parcels.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getParcelsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const query = getParcelsQuerySchema.parse(req.query);
    const result = await getParcels(req.user.id, req.user.roles, query);
    return res.status(200).json({ success: true, data: result });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function getParcelByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const parcel = await getParcelById(id, req.user.id, req.user.roles);
    return res.status(200).json({ success: true, data: parcel });
  } catch (error) {
    next(error);
  }
}

export async function createParcelHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const validatedData = createParcelSchema.parse(req.body);
    const parcel = await createParcel(req.user.id, req.user.roles, validatedData);
    return res.status(201).json({ success: true, message: "Parcel created successfully", data: parcel });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function updateParcelStatusHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const validatedData = updateParcelStatusSchema.parse(req.body);
    const updated = await updateParcelStatus(id, req.user.id, req.user.roles, validatedData);
    return res.status(200).json({ success: true, message: "Parcel status updated successfully", data: updated });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}
