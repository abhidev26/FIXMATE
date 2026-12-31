
import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import { User } from "../models/user.model.js";
import { Session } from "../models/session.model.js";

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

import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../utils/jwt.js";

import { hashToken } from "../utils/token.js";

// Calculate JWT expiration date.
const getTokenExpiry = (token: string): Date => {
  const decoded = jwt.decode(token);

  if (
    !decoded ||
    typeof decoded === "string" ||
    typeof decoded.exp !== "number"
  ) {
    throw new Error("Unable to determine refresh token expiry");
  }

  return new Date(decoded.exp * 1000);
};

// Revoke all active sessions for a user.
const revokeAllUserSessions = async (
  userId: string
): Promise<void> => {
  await Session.updateMany(
    {
      userId,
      revokedAt: null,
    },
    {
      $set: {
        revokedAt: new Date(),
      },
    }
  );
};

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
      next(
        new ConflictError(
          "Email or phone number is already registered"
        )
      );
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
      next(
        new ConflictError(
          "Email or phone number is already registered"
        )
      );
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

    if (
      !user ||
      !(await user.comparePassword(input.password))
    ) {
      next(new UnauthorizedError("Invalid email or password"));
      return;
    }

    if (user.status !== "active") {
      next(new ForbiddenError("Your account is not active"));
      return;
    }

    user.lastLoginAt = new Date();
    await user.save();

    const payload = {
      userId: user._id.toString(),
      role: user.role,
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    await Session.create({
      userId: user._id,
      refreshTokenHash: hashToken(refreshToken),
      expiresAt: getTokenExpiry(refreshToken),
      userAgent: req.get("user-agent") || undefined,
      ipAddress: req.ip || undefined,
    });

    sendSuccess(res, {
      message: "Login successful",
      data: {
        accessToken,
        refreshToken,
        tokenType: "Bearer",
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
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

// REFRESH ACCESS TOKEN
export const refresh: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    const refreshToken = req.body?.refreshToken;

    if (
      typeof refreshToken !== "string" ||
      !refreshToken.trim()
    ) {
      next(new UnauthorizedError("Refresh token is required"));
      return;
    }

    let payload;

    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      if (
        error instanceof jwt.TokenExpiredError ||
        error instanceof jwt.JsonWebTokenError
      ) {
        next(
          new UnauthorizedError(
            "Invalid or expired refresh token"
          )
        );
        return;
      }

      next(error);
      return;
    }

    if (
      !payload.userId ||
      !["customer", "technician", "admin"].includes(payload.role)
    ) {
      next(new UnauthorizedError("Invalid refresh token payload"));
      return;
    }

    const tokenHash = hashToken(refreshToken);

    const session = await Session.findOne({
      refreshTokenHash: tokenHash,
    }).select("+refreshTokenHash +replacedByTokenHash");

    if (!session) {
      next(new UnauthorizedError("Refresh session not found"));
      return;
    }

    // Handle previously revoked sessions.
    if (session.revokedAt) {
      // A replacement means the old token was already rotated.
      if (session.replacedByTokenHash) {
        await revokeAllUserSessions(payload.userId);

        next(
          new UnauthorizedError(
            "Refresh token reuse detected. Please log in again."
          )
        );
        return;
      }

      // No replacement means the session was logged out or revoked.
      next(
        new UnauthorizedError(
          "Refresh session has been revoked"
        )
      );
      return;
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await Session.updateOne(
        {
          _id: session._id,
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        }
      );

      next(
        new UnauthorizedError("Refresh session has expired")
      );
      return;
    }

    if (session.userId.toString() !== payload.userId) {
      next(new UnauthorizedError("Invalid refresh session"));
      return;
    }

    const user = await User.findById(payload.userId);

    if (!user) {
      await revokeAllUserSessions(payload.userId);

      next(new NotFoundError("User profile not found"));
      return;
    }

    if (user.status !== "active") {
      await revokeAllUserSessions(payload.userId);

      next(new ForbiddenError("Your account is not active"));
      return;
    }

    // Atomically consume the old session.
    const consumedSession = await Session.updateOne(
      {
        _id: session._id,
        revokedAt: null,
        expiresAt: { $gt: new Date() },
      },
      {
        $set: {
          revokedAt: new Date(),
          lastUsedAt: new Date(),
        },
      }
    );

    if (consumedSession.modifiedCount !== 1) {
      await revokeAllUserSessions(payload.userId);

      next(
        new UnauthorizedError(
          "Refresh token is no longer valid"
        )
      );
      return;
    }

    const newPayload = {
      userId: user._id.toString(),
      role: user.role,
    };

    const newAccessToken = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);

    const newRefreshTokenHash = hashToken(newRefreshToken);

    await Session.create({
      userId: user._id,
      refreshTokenHash: newRefreshTokenHash,
      expiresAt: getTokenExpiry(newRefreshToken),
      userAgent: req.get("user-agent") || undefined,
      ipAddress: req.ip || undefined,
    });

    // Link the old session to its replacement.
    await Session.updateOne(
      {
        _id: session._id,
      },
      {
        $set: {
          replacedByTokenHash: newRefreshTokenHash,
        },
      }
    );

    sendSuccess(res, {
      message: "Tokens refreshed successfully",
      data: {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        tokenType: "Bearer",
        expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
      },
    });
  } catch (error) {
    next(error);
  }
};

// LOGOUT: REVOKE CURRENT REFRESH SESSION
export const logout: RequestHandler = async (
  req,
  res,
  next
): Promise<void> => {
  try {
    const refreshToken = req.body?.refreshToken;

    if (
      typeof refreshToken === "string" &&
      refreshToken.trim()
    ) {
      await Session.updateOne(
        {
          refreshTokenHash: hashToken(refreshToken),
          revokedAt: null,
        },
        {
          $set: {
            revokedAt: new Date(),
          },
        }
      );
    }

    sendSuccess(res, {
      message: "Logged out successfully",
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
