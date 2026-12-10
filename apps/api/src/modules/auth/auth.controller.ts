import { Request, Response, NextFunction } from "express";
import { registerSchema, loginSchema } from "./auth.validation.js";
import { registerUser, loginUser } from "./auth.service.js";
import { revokeSessionByToken } from "./session.service.js";

const COOKIE_NAME = "session_token";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const validatedData = registerSchema.parse(req.body);
    const result = await registerUser(validatedData);

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie(COOKIE_NAME, result.rawToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_MS,
    });

    return res.status(201).json({
      success: true,
      data: {
        user: result.user,
      },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        error: {
          message: "Validation failed",
          details: error.errors,
          status: 400,
        },
      });
    }
    next(error);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const validatedData = loginSchema.parse(req.body);
    const result = await loginUser(validatedData);

    const isProduction = process.env.NODE_ENV === "production";

    res.cookie(COOKIE_NAME, result.rawToken, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE_MS,
    });

    return res.status(200).json({
      success: true,
      data: {
        user: result.user,
      },
    });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return res.status(400).json({
        success: false,
        error: {
          message: "Validation failed",
          details: error.errors,
          status: 400,
        },
      });
    }
    next(error);
  }
}

export async function logoutHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const token = req.cookies?.[COOKIE_NAME];

    if (token && typeof token === "string") {
      await revokeSessionByToken(token);
    }

    const isProduction = process.env.NODE_ENV === "production";

    res.clearCookie(COOKIE_NAME, {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "none" : "lax",
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  } catch (error) {
    next(error);
  }
}

export async function getMeHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: "Unauthorized",
          status: 401,
        },
      });
    }

    return res.status(200).json({
      success: true,
      data: {
        user: req.user,
        session: req.session,
      },
    });
  } catch (error) {
    next(error);
  }
}
