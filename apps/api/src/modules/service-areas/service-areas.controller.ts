import { Request, Response, NextFunction } from "express";
import { getServiceAreas, createServiceArea, getServiceAreaById, updateServiceArea } from "./service-areas.service.js";
import { getServiceAreasSchema, createServiceAreaSchema, updateServiceAreaSchema } from "./service-areas.validation.js";

export async function getServiceAreasHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validateQuery = getServiceAreasSchema.parse(req.query);
    const result = await getServiceAreas(validateQuery);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
}

export async function getServiceAreaByIdHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const rawId = req.params.id;
    const id = typeof rawId === "string" ? rawId : rawId[0];
    const serviceArea = await getServiceAreaById(id);

    return res.status(200).json({
      success: true,
      data: serviceArea,
    });
  } catch (error) {
    next(error);
  }
}

export async function createServiceAreaHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const validatedData = createServiceAreaSchema.parse(req.body);

    const serviceArea = await createServiceArea(validatedData);

    return res.status(201).json({
      success: true,
      message: "Service area created successfully",
      data: serviceArea,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateServiceAreaHandler(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const rawId = req.params.id;
    const id = typeof rawId === "string" ? rawId : rawId[0];
    const validatedData = updateServiceAreaSchema.parse(req.body);

    const updatedServiceArea = await updateServiceArea(id, validatedData);

    return res.status(200).json({
      success: true,
      message: "Service area updated successfully",
      data: updatedServiceArea,
    });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({
        success: false,
        error: {
          message: "Validation failed",
          details: error.errors,
          status: 400,
        },
      });
    }
    next(error);
  }
}
