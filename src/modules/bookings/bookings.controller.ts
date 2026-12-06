import { NextFunction, Request, Response } from "express";
import { BookingService } from "./bookings.service";
import sendResPonse from "../../utils/sendResponse";
import AppError from "../../errors/AppError";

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

// CANCEL BOOKINGS
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params?.id);
    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, "Invalid booking ID");
    }

    const result = await BookingService.cancelBooking(req.user?.id, id);

    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "Booking canceled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const BookingController = {
  createEventBooking,
  getMyBookings,
  cancelBooking,
};
