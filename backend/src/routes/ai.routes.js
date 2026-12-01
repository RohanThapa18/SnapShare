import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as aiController from "../controllers/ai.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { requireActiveEvent } from "../middleware/eventStatus.js";
import { uploadSelfies } from "../middleware/upload.js";

const router = Router({ mergeParams: true });

const findMyPhotosLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many search attempts, please wait a few minutes", code: "RATE_LIMITED" },
});

router.post("/", requireAuth, requireActiveEvent, findMyPhotosLimiter, uploadSelfies, aiController.findMyPhotos);
export default router;