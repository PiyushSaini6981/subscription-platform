import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validation";
import {
  createSubscriptionSchema,
  renewSubscriptionSchema,
} from "../validators/subscription.validator";
import {
  createSubscriptionHandler,
  getMySubscriptions,
  getSubscriptionByIdHandler,
  renewSubscriptionHandler,
  getAllSubscriptionsHandler,
} from "../controllers/subscription.controller";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize("subscriber", "admin"),
  validate(createSubscriptionSchema),
  createSubscriptionHandler
);
router.get("/my-subscriptions", authenticate, getMySubscriptions);
router.get("/:id", authenticate, getSubscriptionByIdHandler);
router.post(
  "/:id/renew",
  authenticate,
  validate(renewSubscriptionSchema),
  renewSubscriptionHandler
);
router.get(
  "/admin/all",
  authenticate,
  authorize("admin"),
  getAllSubscriptionsHandler
);

export default router;
