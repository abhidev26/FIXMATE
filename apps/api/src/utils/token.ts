
import {
  createHash,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";

/**
 * Hash a token using SHA-256.
 * Store only the hash in MongoDB.
 */
export const hashToken = (token: string): string => {
  return createHash("sha256")
    .update(token, "utf8")
    .digest("hex");
};

/**
 * Generate a cryptographically secure random token.
 */
export const generateSecureToken = (): string => {
  return randomBytes(48).toString("hex");
};

/**
 * Compare two SHA-256 hashes safely.
 */
export const tokenHashesMatch = (
  firstHash: string,
  secondHash: string
): boolean => {
  if (
    !/^[a-f0-9]{64}$/i.test(firstHash) ||
    !/^[a-f0-9]{64}$/i.test(secondHash)
  ) {
    return false;
  }

  const first = Buffer.from(firstHash, "hex");
  const second = Buffer.from(secondHash, "hex");

  return timingSafeEqual(first, second);
};
