
import jwt, { type SignOptions } from "jsonwebtoken";

export interface JwtPayload {
  userId: string;
  role: "customer" | "technician" | "admin";
}

const getAccessSecret = (): string => {
  const secret = process.env.JWT_ACCESS_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_ACCESS_SECRET must contain at least 32 characters");
  }

  return secret;
};

const getRefreshSecret = (): string => {
  const secret = process.env.JWT_REFRESH_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_REFRESH_SECRET must contain at least 32 characters");
  }

  return secret;
};

const getAccessExpiresIn = (): SignOptions["expiresIn"] => {
  return (process.env.JWT_ACCESS_EXPIRES_IN ||
    "15m") as SignOptions["expiresIn"];
};

const getRefreshExpiresIn = (): SignOptions["expiresIn"] => {
  return (process.env.JWT_REFRESH_EXPIRES_IN ||
    "7d") as SignOptions["expiresIn"];
};

export const generateAccessToken = (
  payload: JwtPayload
): string => {
  return jwt.sign(payload, getAccessSecret(), {
    expiresIn: getAccessExpiresIn(),
    issuer: "fixmate-api",
    audience: "fixmate-client",
  });
};

export const generateRefreshToken = (
  payload: JwtPayload
): string => {
  return jwt.sign(payload, getRefreshSecret(), {
    expiresIn: getRefreshExpiresIn(),
    issuer: "fixmate-api",
    audience: "fixmate-client",
  });
};

export const verifyAccessToken = (token: string): JwtPayload => {
  return jwt.verify(token, getAccessSecret(), {
    issuer: "fixmate-api",
    audience: "fixmate-client",
  }) as JwtPayload;
};

export const verifyRefreshToken = (token: string): JwtPayload => {
  return jwt.verify(token, getRefreshSecret(), {
    issuer: "fixmate-api",
    audience: "fixmate-client",
  }) as JwtPayload;
};
