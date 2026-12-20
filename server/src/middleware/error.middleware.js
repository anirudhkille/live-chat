import { sendResponse } from "../utils/response.js";
import { logger } from "../config/logger.js";
import { captureError } from "../utils/sentry.js";

const PRISMA_ERRORS = {
  P2002: { status: 409, message: "Resource already exists" },
  P2003: { status: 400, message: "Request could not be completed" },
  P2014: { status: 400, message: "Request could not be completed" },
  P2025: { status: 404, message: "Not found" },
};

const resolveError = (err) => {
  const prismaError = err?.code ? PRISMA_ERRORS[err.code] : undefined;
  const statusCode =
    prismaError?.status ??
    (Number.isInteger(err?.statusCode) ? err.statusCode : 500);
  return { prismaError, statusCode };
};

const reportServerError = (err, req) => {
  logger.error(
    {
      err: err?.message,
      prismaCode: err?.code,
      method: req.method,
      path: req.originalUrl,
      userId: req.user?.id,
      stack: err?.stack,
    },
    "Request failed",
  );
  captureError(err, {
    path: req.originalUrl,
    method: req.method,
    userId: req.user?.id,
  });
};

const getErrorMessage = (err) => err?.message || "Bad Request";

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  const { prismaError, statusCode } = resolveError(err);

  if (statusCode >= 500) {
    reportServerError(err, req);
    return sendResponse(res, 500, "Internal Server Error");
  }

  sendResponse(res, statusCode, prismaError?.message ?? getErrorMessage(err));
};
