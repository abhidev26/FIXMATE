
import type { Response } from "express";

interface ApiSuccessOptions<T> {
  message: string;
  data?: T;
  statusCode?: number;
}

interface ApiErrorOptions {
  message: string;
  statusCode?: number;
  errors?: unknown;
}

export const sendSuccess = <T>(
  res: Response,
  options: ApiSuccessOptions<T>
): Response => {
  const {
    message,
    data = null,
    statusCode = 200,
  } = options;

  return res.status(statusCode).json({
    success: true,
    message,
    data,
    timestamp: new Date().toISOString(),
  });
};

export const sendError = (
  res: Response,
  options: ApiErrorOptions
): Response => {
  const {
    message,
    statusCode = 500,
    errors,
  } = options;

  return res.status(statusCode).json({
    success: false,
    message,
    ...(errors !== undefined && { errors }),
    timestamp: new Date().toISOString(),
  });
};
