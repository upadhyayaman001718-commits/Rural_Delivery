import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { healthRoutes } from "./routes/health.routes.js";
import { authRoutes } from "./modules/auth/auth.routes.js";
import { errorHandler } from "./middleware/errorHandler.js";

export const createApp = () => {
  const app = express();

  const allowedOrigin = process.env.FRONTEND_URL || "http://localhost:3000";
  app.use(
    cors({
      origin: allowedOrigin,
      credentials: true,
    })
  );

  app.use(express.json());
  app.use(cookieParser());

  // API versioning prefix
  app.use("/api/v1", healthRoutes);
  app.use("/api/v1/auth", authRoutes);

  // 404 handler
  app.use((req, res) => {
    res.status(404).json({
      success: false,
      error: {
        message: "Endpoint not found",
        status: 404,
      },
    });
  });

  app.use(errorHandler);

  return app;
};
