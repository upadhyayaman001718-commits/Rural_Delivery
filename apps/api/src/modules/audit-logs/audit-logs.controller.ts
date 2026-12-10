import { Request, Response, NextFunction } from "express";
import { getAuditLogs } from "./audit-logs.service.js";
import { getAuditLogsQuerySchema } from "./audit-logs.validation.js";

export async function getAuditLogsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const query = getAuditLogsQuerySchema.parse(req.query);
    const result = await getAuditLogs(query);
    return res.status(200).json({ success: true, data: result });
  } catch (error: any) {
    if (error?.name === "ZodError") {
      return res.status(400).json({ success: false, error: { message: "Validation failed", details: error.errors, status: 400 } });
    }
    next(error);
  }
}
