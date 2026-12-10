import { Request, Response, NextFunction } from "express";
import {
  getSlotTemplates,
  createSlotTemplate,
  getDeliverySlots,
  createDeliverySlot,
} from "./delivery-slots.service.js";
import {
  createSlotTemplateSchema,
  createDeliverySlotSchema,
  getDeliverySlotsQuerySchema,
} from "./delivery-slots.validation.js";

export async function getSlotTemplatesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const serviceAreaId = typeof req.query.serviceAreaId === "string" ? req.query.serviceAreaId : undefined;
    const templates = await getSlotTemplates(serviceAreaId);
    return res.status(200).json({ success: true, data: templates });
  } catch (error) {
    next(error);
  }
}

export async function createSlotTemplateHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const validatedData = createSlotTemplateSchema.parse(req.body);
    const template = await createSlotTemplate(validatedData);
    return res.status(201).json({ success: true, message: "Slot template created successfully", data: template });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function getDeliverySlotsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const query = getDeliverySlotsQuerySchema.parse(req.query);
    const slots = await getDeliverySlots(query);
    return res.status(200).json({ success: true, data: slots });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}

export async function createDeliverySlotHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const validatedData = createDeliverySlotSchema.parse(req.body);
    const slot = await createDeliverySlot(validatedData);
    return res.status(201).json({ success: true, message: "Delivery slot created successfully", data: slot });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}
