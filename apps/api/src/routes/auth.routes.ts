
import { Router } from "express";

const router = Router();

router.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    module: "authentication",
    message: "Authentication routes are ready",
  });
});

export default router;
