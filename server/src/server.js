import http from "http";
import * as Sentry from "@sentry/node";
import app from "./app.js";
import { env } from "./config/env.config.js";
import { logger } from "./config/logger.js";
import { prisma } from "./config/prisma.js";
import { redis } from "./config/redis.js";
import { createSocketServer } from "./config/socket.js";

const PORT = env.PORT || 8080;
const SENTRY_FLUSH_TIMEOUT_MS = 2_000;

const server = http.createServer(app);
const io = createSocketServer(server);

server.listen(PORT, () => {
  logger.info(`Server is running on port ${PORT}`);
});

const shutdown = (signal) => {
  logger.info(`${signal} received, shutting down`);

  const forceExit = setTimeout(() => process.exit(1), 10_000);
  forceExit.unref();

  io.close();
  server.close();
  server.closeIdleConnections();

  Promise.allSettled([prisma.$disconnect(), redis.quit()])
    .then(() => Sentry.close(SENTRY_FLUSH_TIMEOUT_MS))
    .catch(() => {})
    .finally(() => process.exit(0));
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
