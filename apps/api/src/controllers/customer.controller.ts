
import type { RequestHandler } from "express";

import { User } from "../models/user.model.js";

import type {
  UpdateCustomerProfileInput,
} from "../schemas/customer.schema.js";

import {
  ConflictError,
  NotFoundError,
  UnauthorizedError,
} from "../utils/api-error.js";

import { sendSuccess } from "../utils/api-response.js";

// GET CUSTOMER PROFILE
export const getCustomerProfile: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    const user = await User.findOne({
      _id: req.user.userId,
      role: "customer",
    });

    if (!user) {
      next(new NotFoundError("Customer profile not found"));
      return;
    }

    sendSuccess(res, {
      message: "Customer profile retrieved successfully",
      data: {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isEmailVerified: user.isEmailVerified,
          lastLoginAt: user.lastLoginAt ?? null,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE CUSTOMER PROFILE
export const updateCustomerProfile: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    const input = req.body as UpdateCustomerProfileInput;

    const user = await User.findOne({
      _id: req.user.userId,
      role: "customer",
    });

    if (!user) {
      next(new NotFoundError("Customer profile not found"));
      return;
    }

    if (input.fullName !== undefined) {
      user.fullName = input.fullName;
    }

    if (input.phone !== undefined) {
      user.phone = input.phone;
    }

    try {
      await user.save();
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        next(
          new ConflictError(
            "This phone number is already registered"
          )
        );
        return;
      }

      throw error;
    }

    sendSuccess(res, {
      message: "Customer profile updated successfully",
      data: {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isEmailVerified: user.isEmailVerified,
          lastLoginAt: user.lastLoginAt ?? null,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
