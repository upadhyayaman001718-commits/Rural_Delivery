import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { healthRoutes } from "./routes/health.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { serviceAreasRoutes } from "./modules/service-areas/service-areas.routes.js";
import { agentRoutes } from "./modules/agents/agents.routes.js";
import { addressRoutes } from "./modules/addresses/addresses.routes.js";
import { agentAvailabilityRoutes } from "./modules/agent-availability/availability.routes.js";
import { deliverySlotRoutes } from "./modules/delivery-slots/delivery-slots.routes.js";
import { parcelRoutes } from "./modules/parcels/parcels.routes.js";
import { deliveryAssignmentRoutes } from "./modules/delivery-assignments/delivery-assignments.routes.js";
import { rescheduleRequestRoutes } from "./modules/reschedule-requests/reschedule-requests.routes.js";
import { collectionPointRoutes } from "./modules/collection-points/collection-points.routes.js";
import { notificationRoutes } from "./modules/notifications/notifications.routes.js";
import { auditLogRoutes } from "./modules/audit-logs/audit-logs.routes.js";

export const createApp = () => {
  const app = express();

  const allowedOrigin =
    process.env.FRONTEND_URL || "http://localhost:3000";

  // 1. Global middleware
  app.use(cors({
    origin: allowedOrigin,
    credentials: true,
  }));

  app.use(express.json());
  app.use(cookieParser());

  // 2. API routes
  app.use("/api/v1", healthRoutes);
  app.use("/api/v1/auth", authRoutes);
  app.use("/api/v1/service-areas", serviceAreasRoutes);
  app.use("/api/v1/agents", agentRoutes);
  app.use("/api/v1/addresses", addressRoutes);
  app.use("/api/v1/agent-availability", agentAvailabilityRoutes);
  app.use("/api/v1/delivery-slots", deliverySlotRoutes);
  app.use("/api/v1/parcels", parcelRoutes);
  app.use("/api/v1/delivery-assignments", deliveryAssignmentRoutes);
  app.use("/api/v1/reschedule-requests", rescheduleRequestRoutes);
  app.use("/api/v1/collection-points", collectionPointRoutes);
  app.use("/api/v1/notifications", notificationRoutes);
  app.use("/api/v1/audit-logs", auditLogRoutes);

  // 3. 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: "Endpoint not found",
        status: 404,
      },
    });
  });

  // 4. Global error handler
  app.use(errorHandler);

  return app;
};
