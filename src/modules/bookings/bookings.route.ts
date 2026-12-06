import { Router } from "express";
import { BookingController } from "./bookings.controller";
import auth from "../../middleware/auth";
import { ROLES } from "../auth/auth.type";

const router = Router();

router.post(
  "/",
  auth(ROLES.ATTENDEE, ROLES.ORGANIZER),
  BookingController.createEventBooking,
);

router.get(
  "/",
  auth(ROLES.ATTENDEE, ROLES.ORGANIZER),
  BookingController.getMyBookings,
);

router.patch(
  "/:id/cancel",
  auth(ROLES.ATTENDEE, ROLES.ORGANIZER),
  BookingController.cancelBooking,
);

export const BookingRoutes = router;
