import { Router } from "express";
import { EventControllers } from "./event.controller";
import validateRequest from "../../middleware/validateRequest";
import { createEventSchema } from "./events.validate";
import auth from "../../middleware/auth";
import { ROLES } from "../auth/auth.type";

const router = Router();

router.post(
  "/",
  validateRequest(createEventSchema),
  auth(ROLES.ORGANIZER),
  EventControllers.createEvent,
);

export const EventROutes = router;
