import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    module: "bookings",
    message: "Booking routes are ready"
  });
});

export default router;
