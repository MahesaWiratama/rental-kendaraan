import { Router } from "express";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { prisma } from "../lib/prisma";
import { env } from "../lib/env";
import { AppError } from "../middleware/errorHandler";
import {
  AUTH_COOKIE_NAME,
  AuthenticatedRequest,
  requireAdmin,
} from "../middleware/auth";

export const authRouter = Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Terlalu banyak percobaan login. Silakan coba lagi dalam 15 menit.",
  },
});

const loginSchema = z.object({
  username: z.string().trim().min(1, "Username wajib diisi"),
  password: z.string().min(1, "Password wajib diisi"),
});

authRouter.post("/login", loginRateLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.parse(req.body);

    const admin = await prisma.admin.findUnique({
      where: { username: parsed.username },
    });

    if (!admin) {
      throw new AppError("Username atau password salah", 401);
    }

    const validPassword = await bcrypt.compare(parsed.password, admin.passwordHash);
    if (!validPassword) {
      throw new AppError("Username atau password salah", 401);
    }

    const token = jwt.sign(
      { adminId: admin.id, username: admin.username },
      env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.cookie(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: env.NODE_ENV === "production",
      maxAge: 24 * 60 * 60 * 1000,
      path: "/",
    });

    res.json({
      success: true,
      data: {
        id: admin.id,
        username: admin.username,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post("/logout", (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: "lax",
    secure: env.NODE_ENV === "production",
    path: "/",
  });
  res.json({
    success: true,
    message: "Berhasil keluar",
  });
});

authRouter.get("/me", requireAdmin, (req: AuthenticatedRequest, res) => {
  res.json({
    success: true,
    data: req.admin,
  });
});
