import { Router } from "express";
import { EventControllers } from "./event.controller";
import validateRequest from "../../middleware/validateRequest";
import { createEventSchema, updateEventSchema } from "./events.validate";

import { ROLES } from "../auth/auth.type";
import auth from "../../middleware/auth";

const router = Router();

router.post(
  "/",
  auth(ROLES.ORGANIZER),
  validateRequest(createEventSchema),
  EventControllers.createEvent,
);

router.get("/", EventControllers.getAllEvents);

router.get("/:id", EventControllers.getEventById);

router.patch(
  "/:id",
  auth(ROLES.ORGANIZER),
  validateRequest(updateEventSchema),
  EventControllers.updateEvent,
);

router.delete("/:id", auth(ROLES.ORGANIZER), EventControllers.deleteEvent);
export const EventRoutes = router;
