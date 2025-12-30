import { z } from "zod";
import mongoose from "mongoose";

const objectIdSchema = z
  .string()
  .refine((value) => mongoose.Types.ObjectId.isValid(value), {
    message: "Invalid ObjectId format",
  });

export const createSubscriptionSchema = z.object({
  body: z.object({
    creatorId: objectIdSchema,
    planType: z.enum(["monthly", "yearly"], {
      errorMap: () => ({
        message: "Plan type must be either monthly or yearly",
      }),
    }),
  }),
});

export const renewSubscriptionSchema = z.object({
  body: z.object({
    planType: z.enum(["monthly", "yearly"], {
      errorMap: () => ({
        message: "Plan type must be either monthly or yearly",
      }),
    }),
  }),
});

export type CreateSubscriptionBody = z.infer<
  typeof createSubscriptionSchema
>["body"];
export type RenewSubscriptionBody = z.infer<
  typeof renewSubscriptionSchema
>["body"];
