import { Router } from "express";

import {
  createService,
  getServices,
  getServiceById,
  updateService,
  updateServiceStatus,
} from "../controllers/service.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  createServiceSchema,
  updateServiceSchema,
  updateServiceStatusSchema,
} from "../schemas/service.schema.js";

const router = Router();

// Public routes
router.get("/", getServices);
router.get("/:serviceId", getServiceById);

// Admin routes
router.post(
  "/",
  authenticate,
  authorize("admin"),
  validate(createServiceSchema),
  createService
);

router.patch(
  "/:serviceId",
  authenticate,
  authorize("admin"),
  validate(updateServiceSchema),
  updateService
);

router.patch(
  "/:serviceId/status",
  authenticate,
  authorize("admin"),
  validate(updateServiceStatusSchema),
  updateServiceStatus
);

export default router;
