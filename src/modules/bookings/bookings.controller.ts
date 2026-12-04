import { NextFunction, Request, Response } from "express";
import { BookingService } from "./bookings.service";
import sendResPonse from "../../utils/sendResponse";

const createEventBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await BookingService.createEventBookingIntoDb(
      req.body,
      req.user?.id,
    );

    sendResPonse(res, {
      statusCode: 201,
      success: true,
      message: "Event booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
// GET User bookings
const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const result = await BookingService.getMyBookings(req.user?.id);

    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "User bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const BookingController = {
  createEventBooking,
  getMyBookings,
};
