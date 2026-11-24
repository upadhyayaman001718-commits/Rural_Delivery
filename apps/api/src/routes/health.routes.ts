import { Router, Request, Response } from "express";
import { prisma } from "@rural-delivery/database";

const router = Router();

router.get("/health", (req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    timestamp: new Date().toISOString(),
    service: "rural-delivery-api",
  });
});

router.get("/health/db", async (req: Request, res: Response) => {
  try {
    // Execute a real lightweight query SELECT 1
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: "ok",
      database: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "error",
      database: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
});

export const healthRoutes = router;
