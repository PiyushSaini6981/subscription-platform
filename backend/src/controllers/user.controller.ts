import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import {
  getAllUsers,
  findUserById,
  getAllCreators,
  userToResponse,
} from "../services/user.service";

export const getAllUsersHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const users = await getAllUsers();
    sendSuccess(
      res,
      { users: users.map(userToResponse) },
      "Users fetched successfully"
    );
  } catch (error: any) {
    sendError(res, "Error fetching users.", 500, error);
  }
};

export const getUserById = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const user = await findUserById(req.params.id);

    if (!user) {
      sendError(res, "User not found.", 404);
      return;
    }

    // Users can only see their own profile unless they're admin
    if (
      req.user!.role !== "admin" &&
      req.user!._id.toString() !== req.params.id
    ) {
      sendError(res, "Access denied.", 403);
      return;
    }

    sendSuccess(res, { user: userToResponse(user) });
  } catch (error: any) {
    sendError(res, "Error fetching user.", 500, error);
  }
};

export const getCreatorsList = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const creators = await getAllCreators();
    sendSuccess(
      res,
      { creators: creators.map(userToResponse) },
      "Creators fetched successfully"
    );
  } catch (error: any) {
    sendError(res, "Error fetching creators.", 500, error);
  }
};
