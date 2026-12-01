
import { Router } from "express";

import * as eventController from "../controllers/event.controller.js";
import * as reportController from "../controllers/report.controller.js";
import * as exportController from "../controllers/export.controller.js";
import { resolveReportSchema } from "../validators/report.validators.js";
import { requireAuth } from "../middleware/auth.js";
import { requireActiveEvent } from "../middleware/eventStatus.js";
import {
  requireEventOwner,
  requireEventPrimaryOwner,
  requireEventParticipant,
} from "../middleware/membership.js";
import { resolveEventRef, resolveEventParam } from "../middleware/resolveEventRef.js";
import { uploadCoverImage } from "../middleware/upload.js";

import { validate } from "../middleware/validate.js";

import {
  createEventSchema,
  updateEventSchema,
  joinEventSchema,
  joinAsPhotographerSchema,
} from "../validators/event.validators.js";
import rateLimit from "express-rate-limit";


const router = Router();
router.param("id", resolveEventParam);

const joinLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many join attempts, please try again later", code: "RATE_LIMITED" },
});

// A full export fetches every photo, so keep it to a few per hour
const exportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many exports, please try again later", code: "RATE_LIMITED" },
});

router.use(requireAuth);
router.get("/:id/photographer-passcode", requireEventOwner, eventController.getPhotographerPasscode);

router.post(
  "/:id/photographer-passcode/regenerate",
  requireActiveEvent,
  requireEventOwner,
  eventController.regeneratePhotographerPasscode
);
router.get("/:id/reports", requireEventOwner, reportController.listEventReports);
router.post(
  "/:id/reports/photos/:photoId/resolve",
  requireActiveEvent,
  requireEventOwner,
  validate(resolveReportSchema),
  reportController.resolvePhotoReports
);
router.get("/:id/export", exportLimiter, requireEventOwner, exportController.exportEventPhotos);

router.post("/:id/join", joinLimiter, requireActiveEvent, validate(joinEventSchema), eventController.joinEvent);
// Any authenticated user can create an event.
router.post(
  "/",
  uploadCoverImage,
  validate(createEventSchema),
  eventController.createEvent
);

router.get("/mine", eventController.listMyEvents);

router.get("/slug/:slug", eventController.getEventBySlug);

router.get("/:id/stats", requireEventOwner, eventController.getEventStats);

router.get("/:id/join-qr", requireEventOwner, eventController.getJoinQr);

router.get(
  "/:id/photographer-join-qr",
  requireEventOwner,
  eventController.getPhotographerJoinQr
);

router.get("/:id/passcode", requireEventOwner, eventController.getEventPasscode);

router.post(
  "/:id/passcode/regenerate",
  requireActiveEvent,
  requireEventOwner,
  eventController.regenerateEventPasscode
);

router.put(
  "/:id",
  requireEventOwner,
  validate(updateEventSchema),
  eventController.updateEvent
);

router.put("/:id/cover", requireActiveEvent, requireEventOwner, uploadCoverImage, eventController.updateEventCover);
router.delete("/:id/cover", requireActiveEvent, requireEventOwner, eventController.removeEventCover);

router.delete("/:id", requireEventPrimaryOwner, eventController.deleteEvent);

router.get("/:id/participants", requireEventParticipant, eventController.getParticipants);

router.delete(
  "/:id/participants/:userId",
  requireActiveEvent,
  requireEventOwner,
  eventController.removeParticipant
);

router.post("/:id/organizers/:userId", requireActiveEvent, requireEventOwner, eventController.addCoOrganizer);
router.delete("/:id/organizers/:userId", requireActiveEvent, requireEventPrimaryOwner, eventController.removeCoOrganizer);
router.post(
  "/:id/join",
  joinLimiter,
  resolveEventRef,
  requireActiveEvent,
  validate(joinEventSchema),
  eventController.joinEvent
);

router.post(
  "/:id/join-as-photographer",
  joinLimiter,
  resolveEventRef,
  requireActiveEvent,
  validate(joinAsPhotographerSchema),
  eventController.joinEventAsPhotographer
);

router.post("/:id/leave", eventController.leaveEvent);

router.get("/:id", requireEventParticipant, eventController.getEvent);

export default router;
