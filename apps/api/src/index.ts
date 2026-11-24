import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { prisma } from "@rural-delivery/database";

const startServer = async () => {
  try {
    // Connect to PostgreSQL via Prisma
    await prisma.$connect();
    console.log("📦 Connected to PostgreSQL successfully via Prisma");

    const app = createApp();
    const port = env.PORT;

    const server = app.listen(port, () => {
      console.log(`🚀 Rural Delivery API running on port ${port} in ${env.NODE_ENV} mode`);
    });

    let isShuttingDown = false;
    const shutdown = async (signal: string) => {
      if (isShuttingDown) return;
      isShuttingDown = true;
      console.log(`\n🔄 Received ${signal}. Shutting down gracefully...`);

      server.close(async () => {
        try {
          await prisma.$disconnect();
          console.log("📦 Prisma disconnected. Server closed.");
          process.exit(0);
        } catch (err) {
          console.error("❌ Error during Prisma disconnect:", err);
          process.exit(1);
        }
      });
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("❌ Failed to connect to database during startup:", error);
    process.exit(1);
  }
};

startServer();
