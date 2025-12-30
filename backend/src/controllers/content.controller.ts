import { NextFunction, Request, Response } from "express";
import {
  checkContentOwnership,
  createContent,
  deleteContent,
  getAllContentForAdmin,
  getContentByCreator,
  getContentById,
  getContentForSubscriber,
  updateContent,
} from "../services/content.service";
import { getActiveSubscriptionsForUser } from "../services/subscription.service";
import { AuthRequest } from "../types";
import { sendError, sendSuccess } from "../utils/response";

export const getAllContent = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    let contents;

    if (req.user!.role === "admin") {
      contents = await getAllContentForAdmin();
    } else if (req.user!.role === "creator") {
      contents = await getContentByCreator(req.user!._id.toString());
    } else {
      const activeSubscriptions = await getActiveSubscriptionsForUser(
        req.user!._id.toString()
      );

      const creatorIds = activeSubscriptions
        .filter((sub) => sub.isValid())
        .map((sub) => sub.creator.toString());

      contents = await getContentForSubscriber(creatorIds);
    }

    sendSuccess(res, { contents }, "Content fetched successfully");
  } catch (error: any) {
    sendError(res, "Error fetching content.", 500, error);
  }
};

export const getContentByIdHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const content = await getContentById(req.params.id);

    if (!content) {
      sendError(res, "Content not found.", 404);
      return;
    }

    // Admin can access everything
    if (req.user!.role === "admin") {
      sendSuccess(res, { content });
      return;
    }

    // Creator can access their own content
    if (
      req.user!.role === "creator" &&
      (content.creator as any)._id.toString() === req.user!._id.toString()
    ) {
      sendSuccess(res, { content });
      return;
    }

    // Subscribers need active subscription
    if (req.user!.role === "subscriber") {
      const activeSubscriptions = await getActiveSubscriptionsForUser(
        req.user!._id.toString()
      );

      const subscription = activeSubscriptions.find(
        (sub) =>
          sub.creator.toString() === (content.creator as any)._id.toString() &&
          sub.isValid()
      );

      if (!subscription) {
        sendError(
          res,
          "You need an active subscription to view this content.",
          403
        );
        return;
      }
    }

    sendSuccess(res, { content });
  } catch (error: any) {
    sendError(res, "Error fetching content.", 500, error);
  }
};

export const createContentHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const { title, description, type, url } = req.body;

    const content = await createContent(
      title,
      req.user!._id.toString(),
      description,
      type || "other",
      url
    );

    sendSuccess(res, { content }, "Content created successfully", 201);
  } catch (error: any) {
    sendError(res, "Error creating content.", 500, error);
  }
};

export const updateContentHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const { title, description, type, url, isActive } = req.body;

    // Check permissions
    const isOwner = await checkContentOwnership(
      req.params.id,
      req.user!._id.toString()
    );

    if (req.user!.role !== "admin" && !isOwner) {
      sendError(res, "You can only edit your own content.", 403);
      return;
    }

    const updates: any = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (type !== undefined) updates.type = type;
    if (url !== undefined) updates.url = url;
    if (isActive !== undefined) updates.isActive = isActive;

    const content = await updateContent(req.params.id, updates);

    if (!content) {
      sendError(res, "Content not found.", 404);
      return;
    }

    sendSuccess(res, { content }, "Content updated successfully");
  } catch (error: any) {
    sendError(res, "Error updating content.", 500, error);
  }
};

export const deleteContentHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    // Check permissions
    const isOwner = await checkContentOwnership(
      req.params.id,
      req.user!._id.toString()
    );

    if (req.user!.role !== "admin" && !isOwner) {
      sendError(res, "You can only delete your own content.", 403);
      return;
    }

    const deleted = await deleteContent(req.params.id);

    if (!deleted) {
      sendError(res, "Content not found.", 404);
      return;
    }

    sendSuccess(res, null, "Content deleted successfully");
  } catch (error: any) {
    sendError(res, "Error deleting content.", 500, error);
  }
};
