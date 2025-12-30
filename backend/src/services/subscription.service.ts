import Subscription from "../models/Subscription";
import { ISubscription } from "../types";
import User from "../models/User";
import { ISubscriptionPopulated, ISubscriptionWithStatus } from "../types";
import moment = require("moment");

// Helper function to calculate expiry date based on plan type
const calculateExpiryDate = (
  planType: "monthly" | "yearly",
  startDate: Date = moment().toDate()
): Date => {
  const start = moment(startDate);
  if (planType === "monthly") {
    return start.clone().add(1, "month").toDate();
  } else if (planType === "yearly") {
    return start.clone().add(1, "year").toDate();
  }
  return start.toDate();
};

export const createSubscription = async (
  subscriberId: string,
  creatorId: string,
  planType: "monthly" | "yearly"
): Promise<ISubscriptionPopulated> => {
  // Deactivate any existing subscription to this creator
  await Subscription.updateMany(
    {
      subscriber: subscriberId,
      creator: creatorId,
      isActive: true,
    },
    { isActive: false }
  );

  // Calculate expiry date
  const startDate = moment().toDate();
  const expiryDate = calculateExpiryDate(planType, startDate);

  // Create new subscription
  const subscription = new Subscription({
    subscriber: subscriberId,
    creator: creatorId,
    planType,
    startDate,
    expiryDate,
  });

  await subscription.save();
  return (await Subscription.findById(subscription._id)
    .populate("creator", "name email")
    .populate("subscriber", "name email")
    .lean()) as ISubscriptionPopulated;
};

export const getUserSubscriptions = async (
  subscriberId: string
): Promise<ISubscriptionWithStatus[]> => {
  const subscriptions = await Subscription.find({
    subscriber: subscriberId,
  })
    .populate("creator", "name email")
    .populate("subscriber", "name email")
    .sort({ createdAt: -1 })
    .lean();

  return subscriptions.map((sub) => {
    const subscription = sub as any;
    const expiryDateWithGrace = moment(subscription.expiryDate).add(3, "days");
    const now = moment();

    const isValid = subscription.isActive
      ? now.isSameOrBefore(expiryDateWithGrace)
      : false;

    const daysRemaining = isValid
      ? Math.ceil(expiryDateWithGrace.diff(now, "days", true))
      : 0;

    return {
      ...subscription,
      isValid,
      daysRemaining,
    } as ISubscriptionWithStatus;
  });
};

export const getSubscriptionById = async (
  id: string
): Promise<ISubscriptionPopulated | null> => {
  return (await Subscription.findById(id)
    .populate("creator", "name email")
    .populate("subscriber", "name email")
    .lean()) as ISubscriptionPopulated | null;
};

export const renewSubscription = async (
  subscriptionId: string,
  planType: "monthly" | "yearly"
): Promise<ISubscriptionPopulated> => {
  const subscription = await Subscription.findById(subscriptionId);
  if (!subscription) {
    throw new Error("Subscription not found");
  }

  // Deactivate old subscription
  subscription.isActive = false;
  await subscription.save();

  // Create new subscription
  const startDate = moment().toDate();
  const expiryDate = calculateExpiryDate(planType, startDate);

  const newSubscription = new Subscription({
    subscriber: subscription.subscriber,
    creator: subscription.creator,
    planType,
    startDate,
    expiryDate,
  });

  await newSubscription.save();
  return (await Subscription.findById(newSubscription._id)
    .populate("creator", "name email")
    .populate("subscriber", "name email")
    .lean()) as ISubscriptionPopulated;
};

export const getAllSubscriptions = async (): Promise<
  ISubscriptionPopulated[]
> => {
  return (await Subscription.find()
    .populate("creator", "name email")
    .populate("subscriber", "name email")
    .sort({ createdAt: -1 })
    .lean()) as ISubscriptionPopulated[];
};

export const getActiveSubscriptionsForUser = async (
  subscriberId: string
): Promise<ISubscription[]> => {
  return await Subscription.find({
    subscriber: subscriberId,
    isActive: true,
  });
};

export const checkCreatorExists = async (
  creatorId: string
): Promise<boolean> => {
  const creator = await User.findById(creatorId);
  return !!creator && creator.role === "creator";
};
