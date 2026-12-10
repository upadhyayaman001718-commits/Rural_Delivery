import { Request, Response, NextFunction } from "express";
import crypto from "crypto";
import { prisma } from "@rural-delivery/database";

const COOKIE_NAME = "session_token";

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (!token || typeof token !== "string") {
      return res.status(401).json({
        success: false,
        error: {
          message: "Authentication required. Missing session token.",
          status: 401,
        },
      });
    }

    // Hash the raw token using SHA-256
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

    // Find session record with user and roles
    const sessionRecord = await prisma.userSessions.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            userRoles: {
              include: {
                role: true,
              },
            },
          },
        },
      },
    });

    if (!sessionRecord) {
      return res.status(401).json({
        success: false,
        error: {
          message: "Invalid or expired session.",
          status: 401,
        },
      });
    }

    // Check if session is expired
    if (sessionRecord.expiresAt <= new Date()) {
      return res.status(401).json({
        success: false,
        error: {
          message: "Session has expired.",
          status: 401,
        },
      });
    }

    // Check if session is revoked
    if (sessionRecord.revokedAt !== null) {
      return res.status(401).json({
        success: false,
        error: {
          message: "Session has been revoked.",
          status: 401,
        },
      });
    }

    // Check if user is active
    if (!sessionRecord.user.isActive) {
      return res.status(401).json({
        success: false,
        error: {
          message: "User account is inactive.",
          status: 401,
        },
      });
    }

    // Attach safe user and session info to request
    req.user = {
      id: sessionRecord.user.id,
      name: sessionRecord.user.name,
      email: sessionRecord.user.email,
      phone: sessionRecord.user.phone,
      isActive: sessionRecord.user.isActive,
      roles: sessionRecord.user.userRoles.map((ur) => ur.role.name),
    };

    req.session = {
      id: sessionRecord.id,
      expiresAt: sessionRecord.expiresAt,
    };

    next();
  } catch (error) {
    next(error);
  }
}

export function requireRole(...allowedRoles: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: "Authentication required.",
          status: 401,
        },
      });
    }

    const hasRole = req.user.roles.some((role) => allowedRoles.includes(role));

    if (!hasRole) {
      return res.status(403).json({
        success: false,
        error: {
          message: "Forbidden. Insufficient permissions.",
          status: 403,
        },
      });
    }

    next();
  };
}
