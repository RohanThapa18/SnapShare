import { Event, Photo } from "../models/index.js";
import { AppError } from "../utils/AppError.js";
import { EVENT_STATUS } from "../constants/enums.js";

export const EVENT_ENDED_MESSAGE =
  "This event has ended and is now read-only. Nothing in it can be changed, but photos you've already purchased can still be downloaded.";

/** True once an event is past its expiry date or is no longer ACTIVE. */
export const isEventClosed = (event) =>
  event.status !== EVENT_STATUS.ACTIVE || new Date(event.expiryDate) < new Date();

// Lazily flips the status if expiry has passed but the scheduled job hasn't run yet,
// then refuses anything that isn't an ACTIVE event.
const assertEventOpen = async (event) => {
  if (event.status === EVENT_STATUS.ACTIVE && event.expiryDate < new Date()) {
    event.status = EVENT_STATUS.EXPIRED;
    await event.save();
  }
  if (event.status !== EVENT_STATUS.ACTIVE) {
    throw new AppError(EVENT_ENDED_MESSAGE, 403, "EVENT_EXPIRED");
  }
};

/**
 * Once an event is EXPIRED (or ARCHIVED) it is read-only. Put this in front of
 * every route that changes something inside the event.
 *
 * The only thing that still works on an ended event is downloading photos the
 * user has already purchased, so routes that serve purchased downloads must
 * NOT use this middleware (see downloadPhoto).
 *
 * Expects the event id at req.params.eventId (or req.params.id as a fallback).
 * Put it BEFORE requireEventOwner / requireEventParticipant so their fuller
 * req.event isn't replaced.
 */
export const requireActiveEvent = async (req, res, next) => {
  try {
    const eventId = req.params.eventId || req.params.id;
    if (!eventId) {
      throw new AppError("Event id missing from request", 400, "EVENT_ID_MISSING");
    }

    const event = await Event.findById(eventId).select("status expiryDate");
    if (!event) {
      throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");
    }

    await assertEventOpen(event);

    if (!req.event) req.event = event;
    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Same rule for routes that only know a photo id (/api/photos/:photoId/...):
 * looks up the photo's event and refuses if that event has ended.
 */
export const requirePhotoEventActive = async (req, res, next) => {
  try {
    const photo = await Photo.findById(req.params.photoId).select("eventId");
    if (!photo) {
      throw new AppError("Photo not found", 404, "PHOTO_NOT_FOUND");
    }

    const event = await Event.findById(photo.eventId).select("status expiryDate");
    if (!event) {
      throw new AppError("Event not found", 404, "EVENT_NOT_FOUND");
    }

    await assertEventOpen(event);
    next();
  } catch (err) {
    next(err);
  }
};