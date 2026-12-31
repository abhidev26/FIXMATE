
import { Router } from "express";

import {
  getCustomerProfile,
  updateCustomerProfile,
} from "../controllers/customer.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  updateCustomerProfileSchema,
} from "../schemas/customer.schema.js";

const router = Router();

// All customer routes require customer authentication.
router.use(authenticate);
router.use(authorize("customer"));

// GET /api/v1/customers/profile
router.get(
  "/profile",
  getCustomerProfile
);

// PATCH /api/v1/customers/profile
router.patch(
  "/profile",
  validate(updateCustomerProfileSchema),
  updateCustomerProfile
);

export default router;
