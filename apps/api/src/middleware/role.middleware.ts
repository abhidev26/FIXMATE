
import type { RequestHandler } from "express";

import type { UserRole } from "../models/user.model.js";
import {
  ForbiddenError,
  UnauthorizedError,
} from "../utils/api-error.js";

export const authorize = (
  ...allowedRoles: UserRole[]
): RequestHandler => {
  return (req, _res, next): void => {
    if (!req.user) {
      next(
        new UnauthorizedError("Authentication required")
      );
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(
        new ForbiddenError(
          "You do not have permission to access this resource"
        )
      );
      return;
    }

    next();
  };
};
