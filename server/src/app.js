import express from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "node:path";
import { fileURLToPath } from "node:url";
import swaggerUi from "swagger-ui-express";
import { errorHandler } from "./middleware/error.middleware.js";
import { openApiSpec } from "./docs/openapi.js";
import attachmentRoutes from "./modules/attachment/attachment.route.js";
import authRoutes from "./modules/auth/auth.route.js";
import callRoutes from "./modules/call/call.route.js";
import conversationRoutes from "./modules/conversation/conversation.route.js";
import messageRoutes from "./modules/message/message.route.js";
import pushRoutes from "./modules/push/push.route.js";
import userKeyRoutes from "./modules/user-key/user-key.route.js";
import userRoutes from "./modules/user/user.route.js";
import { prisma } from "./config/prisma.js";
import { redis } from "./config/redis.js";
import { asyncHandler } from "./utils/asyncHandler.js";
import { env } from "./config/env.config.js";
import { sendResponse } from "./utils/response.js";
import { logger } from "./config/logger.js";
import pinoHttp from "pino-http";
import {
  register,
  httpRequestDuration,
  httpRequestsTotal,
} from "./config/metrics.js";

const app = express();

app.disable("x-powered-by");

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
  }),
);

// One hop in front of the app (the reverse proxy or container ingress). Without
// this Express reports the proxy's address as req.ip, so every client shares a
// single rate-limit bucket.
app.set("trust proxy", 1);

app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  if (req.path.startsWith("/api")) {
    res.setHeader("Cache-Control", "no-store");
  }
  next();
});

app.use(
  cors({
    origin: env.ALLOWED_ORIGNS,
    credentials: true,
  }),
);

app.use(cookieParser());

app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on("finish", () => {
    const route = req.route?.path
      ? `${req.baseUrl}${req.route.path}`
      : req.path;
    const labels = {
      method: req.method,
      route,
      status_code: res.statusCode,
    };
    end(labels);
    httpRequestsTotal.inc(labels);
  });
  next();
});

app.use(
  pinoHttp({
    logger,
    autoLogging: true,
    customLogLevel: (req, res, err) => {
      if (err || res.statusCode >= 500) return "error";
      if (res.statusCode >= 400) return "warn";
      return "info";
    },
  }),
);
app.use((req, res, next) => {
  if (req.id) res.setHeader("X-Request-Id", req.id);
  next();
});
app.use(compression());

app.get("/api/health", (req, res) => {
  sendResponse(res, 200, "Api running successfully", {
    uptime: process.uptime(),
    timeStamp: Date.now(),
  });
});

app.get(
  "/api/ready",
  asyncHandler(async (req, res) => {
    const checks = { database: false, redis: false };
    try {
      await prisma.$queryRaw`SELECT 1`;
      checks.database = true;
    } catch (error) {
      logger.error({ err: error.message }, "Readiness: database check failed");
    }
    try {
      const pong = await redis.ping();
      checks.redis = pong === "PONG";
    } catch (error) {
      logger.error({ err: error.message }, "Readiness: redis check failed");
    }
    const ready = checks.database && checks.redis;
    sendResponse(
      res,
      ready ? 200 : 503,
      ready ? "Service ready" : "Service not ready",
      { ...checks, uptime: process.uptime(), timeStamp: Date.now() },
    );
  }),
);

const publicDir = path.dirname(fileURLToPath(import.meta.url));
app.use(express.static(path.join(publicDir, "..", "public")));

app.use("/api/attachment", attachmentRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/call", callRoutes);
app.use("/api/conversation", conversationRoutes);
app.use("/api/message", messageRoutes);
app.use("/api/push", pushRoutes);
app.use("/api/user-key", userKeyRoutes);
app.use("/api/user", userRoutes);

app.get("/api/docs.json", (req, res) => {
  res.json(openApiSpec);
});

app.get(
  "/metrics",
  asyncHandler(async (req, res) => {
    res.set("Content-Type", register.contentType);
    res.end(await register.metrics());
  }),
);

app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, {
    customSiteTitle: "Live Chat API Docs",
  }),
);

app.use((req, res) => {
  sendResponse(res, 404, "Route not found");
});

app.use(errorHandler);

export default app;
