import { Request, Response, NextFunction } from "express";
import {
  getAddresses,
  getAddressById,
  createAddress,
  updateAddress,
  deleteAddress,
} from "./addresses.service.js";
import { createAddressSchema, updateAddressSchema } from "./addresses.validation.js";

function getIdParam(req: Request): string {
  const rawId = req.params.id;
  return typeof rawId === "string" ? rawId : rawId[0];
}

export async function getAddressesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const isAdmin = req.user.roles.includes("ADMIN");
    const queryUserId = typeof req.query.userId === "string" ? req.query.userId : undefined;
    const addresses = await getAddresses(req.user.id, isAdmin, queryUserId);
    return res.status(200).json({ success: true, data: addresses });
  } catch (error) {
    next(error);
  }
}

export async function getAddressByIdHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const isAdmin = req.user.roles.includes("ADMIN");
    const address = await getAddressById(id, req.user.id, isAdmin);
    return res.status(200).json({ success: true, data: address });
  } catch (error) {
    next(error);
  }
}

export async function createAddressHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const validatedData = createAddressSchema.parse(req.body);
    const address = await createAddress(req.user.id, validatedData);
    return res.status(201).json({ success: true, message: "Address created successfully", data: address });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function updateAddressHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const isAdmin = req.user.roles.includes("ADMIN");
    const validatedData = updateAddressSchema.parse(req.body);
    const address = await updateAddress(id, req.user.id, isAdmin, validatedData);
    return res.status(200).json({ success: true, message: "Address updated successfully", data: address });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function deleteAddressHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({ success: false, error: { message: "Unauthorized", status: 401 } });
    }
    const id = getIdParam(req);
    const isAdmin = req.user.roles.includes("ADMIN");
    await deleteAddress(id, req.user.id, isAdmin);
    return res.status(200).json({ success: true, message: "Address deleted successfully" });
  } catch (error) {
    next(error);
  }
}
