import { Response, NextFunction, Request } from "express";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { AuthRequest } from "../types";
import { sendError } from "../utils/response";
import dotenv from "dotenv";
dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET as string;

// Verify JWT token
export const authenticate = async (
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace("Bearer ", "");

    if (!token) {
      sendError(res, "No token provided. Access denied.", 401);
      return;
    }

    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const user = await User.findById(decoded.userId).select("-password");

    if (!user) {
      sendError(res, "User not found. Invalid token.", 401);
      return;
    }

    req.user = user;
    next();
  } catch (error) {
    sendError(res, "Invalid or expired token.", 401);
  }
};

// Check if user has required role
export const authorize = (
  ...roles: Array<"admin" | "creator" | "subscriber">
) => {
  return (
    req: Request & AuthRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      sendError(res, "Authentication required.", 401);
      return;
    }

    if (!roles.includes(req.user.role)) {
      sendError(
        res,
        `Access denied. Required role: ${roles.join(" or ")}.`,
        403
      );
      return;
    }

    next();
  };
};
