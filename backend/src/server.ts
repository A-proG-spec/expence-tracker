
import "dotenv/config";

import  { prisma, connectDatabase } from "./config/database.js";
import app from "./app.js";

import type { Server } from "node:http";

const PORT = Number(process.env.PORT) || 5000;

let server: Server | undefined;
let shuttingDown = false;

const startServer = async (): Promise<void> => {
  await connectDatabase();

  server = app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

const shutdown = (signal: string): void => {
  if (shuttingDown) {
    return;
  }

  shuttingDown = true;

  console.log(`${signal} received. Starting graceful shutdown...`);

  const forceShutdown = setTimeout(() => {
    console.error("Graceful shutdown timed out.");

    server?.closeAllConnections();

    process.exit(1);
  }, 10000);

  forceShutdown.unref();

  // If the HTTP server was never started,
  // there are no HTTP connections to close.
  if (!server) {
    void prisma.$disconnect().finally(() => {
      clearTimeout(forceShutdown);
      process.exit(0);
    });

    return;
  }

  // Stop accepting new connections.
  server.close(async (error) => {
    clearTimeout(forceShutdown);

    if (error) {
      console.error("HTTP server shutdown failed:", error);
      process.exitCode = 1;
    }

    try {
      await prisma.$disconnect();

      console.log("Database connections closed.");
    } catch (disconnectError) {
      console.error("Database shutdown failed:", disconnectError);
      process.exitCode = 1;
    }

    console.log("Application shutdown completed.");
  });
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

startServer().catch(async (error) => {
  console.error("Failed to start server:", error);

  await prisma.$disconnect().catch((disconnectError) => {
    console.error("Database cleanup failed:", disconnectError);
  });

  process.exitCode = 1;
});
