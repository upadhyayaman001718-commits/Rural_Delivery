import crypto from "crypto";
import { prisma } from "@rural-delivery/database";

const SESSION_EXPIRY_DAYS = 7;

export interface GeneratedSession {
  rawToken: string;
  tokenHash: string;
  expiresAt: Date;
}

export function generateSessionToken(): GeneratedSession {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_EXPIRY_DAYS);

  return { rawToken, tokenHash, expiresAt };
}

export async function createSessionForUser(userId: string) {
  const { rawToken, tokenHash, expiresAt } = generateSessionToken();

  await prisma.userSessions.create({
    data: {
      userId,
      tokenHash,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function revokeSessionByToken(rawToken: string): Promise<void> {
  if (!rawToken || typeof rawToken !== "string") {
    return;
  }

  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");

  try {
    await prisma.userSessions.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  } catch (error) {
    // Safely swallow errors on logout revocation to ensure idempotency and safety
  }
}
