import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import {
  getAllUsersHandler,
  getUserById,
  getCreatorsList,
} from "../controllers/user.controller";

const router = Router();

router.get("/", authenticate, authorize("admin"), getAllUsersHandler);
router.get("/:id", authenticate, getUserById);
router.get("/creators/list", authenticate, getCreatorsList);

export default router;
