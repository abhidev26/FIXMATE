
import type { ErrorRequestHandler } from "express";
import { ApiError } from "../utils/api-error.js";

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  const isApiError = error instanceof ApiError;

  const statusCode = isApiError
    ? error.statusCode
    : 500;

  const message = isApiError
    ? error.message
    : "Internal server error";

  if (!isApiError || statusCode >= 500) {
    console.error("FIXMATE SERVER ERROR:", error);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(isApiError && error.errors !== undefined
      ? { errors: error.errors }
      : {}),
    ...(process.env.NODE_ENV === "development" && {
      stack: error instanceof Error ? error.stack : undefined,
    }),
    timestamp: new Date().toISOString(),
  });
};
