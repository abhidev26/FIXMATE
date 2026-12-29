
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import { verifyAccessToken } from "../utils/jwt.js";
import { UnauthorizedError } from "../utils/api-error.js";
import type { JwtPayload } from "../utils/jwt.js";

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}

export const authenticate: RequestHandler = (
  req,
  _res,
  next
): void => {
  const authorization = req.headers.authorization;

  if (!authorization || !authorization.startsWith("Bearer ")) {
    next(
      new UnauthorizedError("Authentication token is required")
    );
    return;
  }

  const token = authorization.slice(7).trim();

  if (!token) {
    next(
      new UnauthorizedError("Authentication token is required")
    );
    return;
  }

  try {
    req.user = verifyAccessToken(token);
    next();
  } catch (error) {
    if (
      error instanceof jwt.TokenExpiredError ||
      error instanceof jwt.JsonWebTokenError
    ) {
      next(
        new UnauthorizedError("Invalid or expired access token")
      );
      return;
    }

    next(error);
  }
};
