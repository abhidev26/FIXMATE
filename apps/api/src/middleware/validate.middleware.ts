
import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from "express";

import { z } from "zod";
import { ValidationError } from "../utils/api-error.js";

type ValidationTarget = "body" | "params" | "query";

export const validate = (
  schema: z.ZodType,
  target: ValidationTarget = "body"
): RequestHandler => {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      const formattedErrors = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }));

      next(
        new ValidationError(
          "Request validation failed",
          formattedErrors
        )
      );
      return;
    }

    if (target === "body") {
      req.body = result.data;
    }

    next();
  };
};
