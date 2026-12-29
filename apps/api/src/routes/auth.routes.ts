
import { Router } from "express";

import {
  register,
  login,
  getMe,
} from "../controllers/auth.controller.js";

import { validate } from "../middleware/validate.middleware.js";
import { authenticate } from "../middleware/auth.middleware.js";

import {
  registerSchema,
  loginSchema,
} from "../schemas/auth.schema.js";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    module: "authentication",
    message: "Authentication routes are ready",
  });
});

// Customer registration
router.post("/register", validate(registerSchema), register);

// Customer login
router.post("/login", validate(loginSchema), login);

// Protected logged-in user profile
router.get("/me", authenticate, getMe);

export default router;
