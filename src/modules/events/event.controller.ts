import { NextFunction, Request, Response } from "express";
import { EventServices } from "./event.service";
import sendResPonse from "../../utils/sendResponse";

// CREATE A NEW EVENT
const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const organizerId = req.user?.id;
    const result = await EventServices.createEventIntoDB(req.body, organizerId);

    sendResPonse(res, {
      statusCode: 201,
      success: true,
      message: "Event Create Successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// GET ALL EVENTS
export const EventControllers = {
  createEvent,
};
