import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import { validate } from "../middleware/validation";
import {
  createContentSchema,
  updateContentSchema,
} from "../validators/content.validator";
import {
  getAllContent,
  getContentByIdHandler,
  createContentHandler,
  updateContentHandler,
  deleteContentHandler,
} from "../controllers/content.controller";

const router = Router();

router.get("/", authenticate, getAllContent);
router.get("/:id", authenticate, getContentByIdHandler);
router.post(
  "/",
  authenticate,
  authorize("creator", "admin"),
  validate(createContentSchema),
  createContentHandler
);
router.put(
  "/:id",
  authenticate,
  validate(updateContentSchema),
  updateContentHandler
);
router.delete("/:id", authenticate, deleteContentHandler);

export default router;
