import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../lib/env";
import { AppError } from "./errorHandler";

export const AUTH_COOKIE_NAME = "tama_admin_token";

export interface AdminJwtPayload {
  adminId: number;
  username: string;
}

export interface AuthenticatedRequest extends Request {
  admin?: AdminJwtPayload;
}

export function requireAdmin(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
) {
  const token = req.cookies?.[AUTH_COOKIE_NAME];
  if (!token || typeof token !== "string") {
    return next(new AppError("Silakan login sebagai admin terlebih dahulu", 401));
  }

  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as AdminJwtPayload;
    req.admin = decoded;
    return next();
  } catch {
    return next(new AppError("Sesi tidak valid atau telah berakhir", 401));
  }
}
