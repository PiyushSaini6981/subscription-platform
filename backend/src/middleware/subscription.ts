import { Response, NextFunction, Request } from "express";
import Subscription from "../models/Subscription";
import { AuthRequest } from "../types";
import { sendError } from "../utils/response";

// Check if user has active subscription to a creator
export const checkSubscription = async (
  req: Request & AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const subscriberId = req.user!._id;
    const creatorId =
      (req.params as any).creatorId ||
      (req.body as any).creatorId ||
      (req.query as any).creatorId;

    if (!creatorId) {
      sendError(res, "Creator ID is required.", 400);
      return;
    }

    // Admin can access everything
    if (req.user!.role === "admin") {
      return next();
    }

    // Creator can access their own content
    if (
      req.user!.role === "creator" &&
      subscriberId.toString() === creatorId.toString()
    ) {
      return next();
    }

    // Check for active subscription
    const subscription = await Subscription.findOne({
      subscriber: subscriberId,
      creator: creatorId,
      isActive: true,
    });

    if (!subscription) {
      sendError(res, "No active subscription found for this creator.", 403);
      return;
    }

    // Check if subscription is valid (including grace period)
    if (!subscription.isValid()) {
      sendError(
        res,
        "Your subscription has expired. Please renew to continue accessing content.",
        403
      );
      return;
    }

    req.subscription = subscription;
    next();
  } catch (error: any) {
    sendError(res, "Error checking subscription.", 500, error);
  }
};
