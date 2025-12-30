import { Request, Response, NextFunction } from "express";
import { AuthRequest } from "../types";
import { sendSuccess, sendError } from "../utils/response";
import {
  createSubscription,
  getUserSubscriptions,
  getSubscriptionById,
  renewSubscription,
  getAllSubscriptions,
  checkCreatorExists,
} from "../services/subscription.service";
import moment = require("moment");

export const createSubscriptionHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const { creatorId, planType } = req.body;

    // Check if creator exists
    const creatorExists = await checkCreatorExists(creatorId);
    if (!creatorExists) {
      sendError(res, "Creator not found.", 404);
      return;
    }

    // Check if user is trying to subscribe to themselves
    if (req.user!._id.toString() === creatorId) {
      sendError(res, "You cannot subscribe to yourself.", 400);
      return;
    }

    const subscription = await createSubscription(
      req.user!._id.toString(),
      creatorId,
      planType
    );

    sendSuccess(
      res,
      { subscription },
      "Subscription created successfully",
      201
    );
  } catch (error: any) {
    sendError(res, "Error creating subscription.", 500, error);
  }
};

export const getMySubscriptions = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const subscriptions = await getUserSubscriptions(req.user!._id.toString());
    sendSuccess(res, { subscriptions }, "Subscriptions fetched successfully");
  } catch (error: any) {
    sendError(res, "Error fetching subscriptions.", 500, error);
  }
};

export const getSubscriptionByIdHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const subscription = await getSubscriptionById(req.params.id);

    if (!subscription) {
      sendError(res, "Subscription not found.", 404);
      return;
    }

    // Users can only see their own subscriptions unless they're admin
    if (
      req.user!.role !== "admin" &&
      (subscription.subscriber as any)._id.toString() !==
        req.user!._id.toString()
    ) {
      sendError(res, "Access denied.", 403);
      return;
    }

    // Calculate validity
    const now = moment();
    const expiryDateWithGrace = moment(subscription.expiryDate).add(3, "days");
    const isValid =
      subscription.isActive && now.isSameOrBefore(expiryDateWithGrace);

    sendSuccess(res, {
      subscription: {
        ...subscription,
        isValid,
      },
    });
  } catch (error: any) {
    sendError(res, "Error fetching subscription.", 500, error);
  }
};

export const renewSubscriptionHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const { planType } = req.body;

    const subscription = await getSubscriptionById(req.params.id);
    if (!subscription) {
      sendError(res, "Subscription not found.", 404);
      return;
    }

    // Check permissions
    if (
      req.user!.role !== "admin" &&
      (subscription.subscriber as any)._id.toString() !==
        req.user!._id.toString()
    ) {
      sendError(res, "Access denied.", 403);
      return;
    }

    const newSubscription = await renewSubscription(req.params.id, planType);

    sendSuccess(
      res,
      { subscription: newSubscription },
      "Subscription renewed successfully"
    );
  } catch (error: any) {
    sendError(res, "Error renewing subscription.", 500, error);
  }
};

export const getAllSubscriptionsHandler = async (
  req: Request & AuthRequest,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  try {
    const subscriptions = await getAllSubscriptions();
    sendSuccess(res, { subscriptions }, "Subscriptions fetched successfully");
  } catch (error: any) {
    sendError(res, "Error fetching subscriptions.", 500, error);
  }
};
