import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as photoController from "../controllers/photo.controller.js";
import * as interactionController from "../controllers/interaction.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { requireActiveEvent, requirePhotoEventActive } from "../middleware/eventStatus.js";
import { requireEventParticipant, requireEventPhotographer } from "../middleware/membership.js";
import { requireEventOwner } from "../middleware/membership.js";
import { uploadMultiple } from "../middleware/upload.js";
import { validate } from "../middleware/validate.js";
import * as reportController from "../controllers/report.controller.js";
import { reportPhotoSchema } from "../validators/report.validators.js";

// Nested under /api/events/:id/photos
export const eventPhotoRouter = Router({ mergeParams: true });

eventPhotoRouter.use(requireAuth);

eventPhotoRouter.get("/", requireEventParticipant, photoController.listPhotos);
// Lightweight poll behind the "N new photos" banner
eventPhotoRouter.get("/new-count", requireEventParticipant, photoController.countNewPhotos);

eventPhotoRouter.post(
  "/official",
  requireActiveEvent,
  requireEventPhotographer,
  uploadMultiple,
  photoController.uploadOfficialPhotos
);

eventPhotoRouter.post(
  "/community",
  requireActiveEvent,
  requireEventParticipant,
  uploadMultiple,
  photoController.uploadCommunityPhotos
);

eventPhotoRouter.post("/sync", requireActiveEvent, requireEventOwner, photoController.syncEventPhotosWithCloudinary);

export const photoRouter = Router();
photoRouter.use(requireAuth);

photoRouter.delete("/:photoId", requirePhotoEventActive, photoController.deletePhoto);
photoRouter.put("/:photoId", requirePhotoEventActive, photoController.updatePhotoMeta);
photoRouter.get("/:photoId/download", photoController.downloadPhoto);

const reportLimiter = rateLimit({ windowMs: 60 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false });
photoRouter.post("/:photoId/report", reportLimiter, requirePhotoEventActive, validate(reportPhotoSchema), reportController.reportPhoto);

photoRouter.post("/:photoId/like", requirePhotoEventActive, interactionController.likePhoto);
photoRouter.delete("/:photoId/like", requirePhotoEventActive, interactionController.unlikePhoto);
photoRouter.post("/:photoId/favourite", requirePhotoEventActive, interactionController.favouritePhoto);
photoRouter.delete("/:photoId/favourite", requirePhotoEventActive, interactionController.unfavouritePhoto);

photoRouter.get("/favourites/mine", interactionController.listMyFavourites);
photoRouter.get("/likes/mine", interactionController.listMyLikes);