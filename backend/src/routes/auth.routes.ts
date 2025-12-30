import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { validate } from "../middleware/validation";
import { signupSchema, loginSchema } from "../validators/auth.validator";
import { signup, login, getCurrentUser } from "../controllers/auth.controller";

const router = Router();

router.post("/signup", validate(signupSchema), signup);
router.post("/login", validate(loginSchema), login);
router.get("/me", authenticate, getCurrentUser);

export default router;
