
import { Router } from "express";

import {
  getCustomerProfile,
  updateCustomerProfile,
} from "../controllers/customer.controller.js";

import {
  createAddress,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
} from "../controllers/address.controller.js";

import { authenticate } from "../middleware/auth.middleware.js";
import { authorize } from "../middleware/role.middleware.js";
import { validate } from "../middleware/validate.middleware.js";

import {
  updateCustomerProfileSchema,
} from "../schemas/customer.schema.js";

import {
  createAddressSchema,
  updateAddressSchema,
} from "../schemas/address.schema.js";

const router = Router();

// All customer routes require customer authentication.
router.use(authenticate);
router.use(authorize("customer"));

// CUSTOMER PROFILE

router.get(
  "/profile",
  getCustomerProfile
);

router.patch(
  "/profile",
  validate(updateCustomerProfileSchema),
  updateCustomerProfile
);

// CUSTOMER ADDRESS MANAGEMENT

// POST /api/v1/customers/addresses
router.post(
  "/addresses",
  validate(createAddressSchema),
  createAddress
);

// GET /api/v1/customers/addresses
router.get(
  "/addresses",
  getAddresses
);

// PATCH /api/v1/customers/addresses/:addressId
router.patch(
  "/addresses/:addressId",
  validate(updateAddressSchema),
  updateAddress
);

// DELETE /api/v1/customers/addresses/:addressId
router.delete(
  "/addresses/:addressId",
  deleteAddress
);

// PATCH /api/v1/customers/addresses/:addressId/default
router.patch(
  "/addresses/:addressId/default",
  setDefaultAddress
);

export default router;
