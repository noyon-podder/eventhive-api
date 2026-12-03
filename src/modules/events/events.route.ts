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
export const EventRoutes = router;

// {
//    "email": "admin@gmail.com",
//   "password": "123456789"

// }
