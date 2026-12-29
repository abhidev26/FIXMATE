
import type { RequestHandler } from "express";

import { User } from "../models/user.model.js";
import type {
  RegisterInput,
  LoginInput,
} from "../schemas/auth.schema.js";

import {
  ConflictError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
} from "../utils/api-error.js";

import { sendSuccess } from "../utils/api-response.js";
import { generateAccessToken } from "../utils/jwt.js";

// CUSTOMER REGISTRATION
export const register: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    const input = req.body as RegisterInput;

    const existingUser = await User.findOne({
      $or: [
        { email: input.email },
        { phone: input.phone },
      ],
    });

    if (existingUser) {
      next(new ConflictError("Email or phone number is already registered"));
      return;
    }

    const user = await User.create(input);

    sendSuccess(res, {
      message: "Customer registered successfully",
      statusCode: 201,
      data: {
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isEmailVerified: user.isEmailVerified,
        },
      },
    });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      next(new ConflictError("Email or phone number is already registered"));
      return;
    }

    next(error);
  }
};

// CUSTOMER LOGIN
export const login: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    const input = req.body as LoginInput;

    const user = await User.findOne({
      email: input.email,
    }).select("+password");

    if (!user || !(await user.comparePassword(input.password))) {
      next(new UnauthorizedError("Invalid email or password"));
      return;
    }

    if (user.status !== "active") {
      next(new ForbiddenError("Your account is not active"));
      return;
    }

    user.lastLoginAt = new Date();
    await user.save();

    const accessToken = generateAccessToken({
      userId: user._id.toString(),
      role: user.role,
    });

    sendSuccess(res, {
      message: "Login successful",
      data: {
        accessToken,
        tokenType: "Bearer",
        user: {
          id: user._id.toString(),
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          isEmailVerified: user.isEmailVerified,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// GET LOGGED-IN USER PROFILE
export const getMe: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    if (!req.user?.userId) {
      next(new UnauthorizedError("Authentication required"));
      return;
    }

    const user = await User.findById(req.user.userId);

    if (!user) {
      next(new NotFoundError("User profile not found"));
      return;
    }

    if (user.status !== "active") {
      next(new ForbiddenError("Your account is not active"));
      return;
    }

    sendSuccess(res, {
      message: "Profile retrieved successfully",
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
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
