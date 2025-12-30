import mongoose, { Schema } from "mongoose";
import { ISubscription } from "../types";
import moment = require("moment");

const subscriptionSchema = new Schema<ISubscription>(
  {
    subscriber: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    creator: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    planType: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },
    startDate: {
      type: Date,
      default: Date.now,
      required: true,
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Index to prevent duplicate active subscriptions
subscriptionSchema.index({ subscriber: 1, creator: 1, isActive: 1 });

// Method to check if subscription is valid (including grace period)
subscriptionSchema.methods.isValid = function (): boolean {
  if (!this.isActive) return false;

  const now = moment();
  const expiryDate = moment(this.expiryDate);
  const gracePeriodEnd = expiryDate.clone().add(3, "days"); // 3 days grace period

  return now.isSameOrBefore(gracePeriodEnd);
};

// Static method to calculate expiry date (using moment.js)
// subscriptionSchema.statics.calculateExpiryDate = function (
//   planType: "monthly" | "yearly",
//   startDate: Date = moment().toDate()
// ): Date {
//   const start = moment(startDate);
//   if (planType === "monthly") {
//     return start.clone().add(1, "month").toDate();
//   } else if (planType === "yearly") {
//     return start.clone().add(1, "year").toDate();
//   }
//   return start.toDate();
// };

export default mongoose.model<ISubscription>(
  "Subscription",
  subscriptionSchema
);
