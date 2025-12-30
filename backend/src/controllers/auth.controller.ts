import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import {
  findUserByEmail,
  createUser,
  userToResponse,
} from "../services/user.service";
import { generateToken } from "../utils/jwt";

export const signup = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const { name, age, email, password, role } = req.body;

    // Check if user already exists
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      sendError(res, "User with this email already exists.", 400);
      return;
    }

    // Create user
    const user = await createUser(
      name,
      age,
      email,
      password,
      role || "subscriber"
    );

    // Generate token
    const token = generateToken(user._id.toString());

    sendSuccess(
      res,
      {
        token,
        user: userToResponse(user),
      },
      "User created successfully",
      201
    );
  } catch (error: any) {
    sendError(res, "Error creating user.", 500, error);
  }
};

export const login = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await findUserByEmail(email);
    if (!user) {
      sendError(res, "Invalid email or password.", 401);
      return;
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      sendError(res, "Invalid email or password.", 401);
      return;
    }

    console.log("user", user);

    // Generate token
    const token = generateToken(user._id.toString());

    sendSuccess(
      res,
      {
        token,
        user: userToResponse(user),
      },
      "Login successful"
    );
  } catch (error: any) {
    console.log("error", error);
    sendError(res, "Error during login.", 500, error);
  }
};

export const getCurrentUser = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    if (!req.user) {
      sendError(res, "User not found.", 404);
      return;
    }
    sendSuccess(res, {
      user: userToResponse(req.user),
    });
  } catch (error: any) {
    sendError(res, "Error fetching user.", 500, error);
  }
};
