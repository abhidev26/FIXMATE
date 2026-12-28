import { Router } from "express";

import authRoutes from "./auth.routes.js";
import customerRoutes from "./customer.routes.js";
import technicianRoutes from "./technician.routes.js";
import serviceRoutes from "./service.routes.js";
import bookingRoutes from "./booking.routes.js";
import adminRoutes from "./admin.routes.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/customers", customerRoutes);
router.use("/technicians", technicianRoutes);
router.use("/services", serviceRoutes);
router.use("/bookings", bookingRoutes);
router.use("/admin", adminRoutes);

export default router;
