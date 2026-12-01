import { Router } from "express";
import * as photographerController from "../controllers/photographer.controller.js";
import { requireAuth } from "../middleware/auth.js";
import { requireActiveEvent } from "../middleware/eventStatus.js";
import { requireEventOwner, requireEventParticipant } from "../middleware/membership.js";
import { validate } from "../middleware/validate.js";
import { addPhotographerSchema, setPermissionSchema } from "../validators/photographer.validators.js";

const router = Router({ mergeParams: true });

router.use(requireAuth);

router.get("/", requireEventParticipant, photographerController.listPhotographers);
router.post("/", requireActiveEvent, requireEventOwner, photographerController.addPhotographer);
router.delete("/:userId", requireActiveEvent, requireEventOwner, photographerController.removePhotographer);
router.put("/:userId/permission", requireActiveEvent, requireEventOwner, photographerController.setPhotographerPermission);
router.post("/", requireActiveEvent, requireEventOwner, validate(addPhotographerSchema), photographerController.addPhotographer);
router.put(
  "/:userId/permission",
  requireActiveEvent,
  requireEventOwner,
  validate(setPermissionSchema),
  photographerController.setPhotographerPermission
);

export default router;