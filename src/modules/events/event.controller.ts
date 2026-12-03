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
const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search = req.query.search as string | undefined;
    const result = await EventServices.getAllEventsIntoDB(search);

    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "Events Retrieved Successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// GET EVENT BY ID
const getEventById = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const eventId = req.params.id as string;
    const result = await EventServices.getEventByIdFromDB(eventId);

    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "Event Retrieved Successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE EVENT BY ID
const updateEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const eventId = Number(req.params.id);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      sendResPonse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid event id",
      });
      return;
    }

    const organizerId = req.user?.id;

    console.log({ eventId, organizerId, body: req.body });
    const result = await EventServices.updateEventIntoDB(
      eventId,
      req.body,
      organizerId,
    );

    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "Event Updated Successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE EVENT BY ID
const deleteEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const eventId = Number(req.params.id);
    if (!Number.isInteger(eventId) || eventId <= 0) {
      sendResPonse(res, {
        statusCode: 400,
        success: false,
        message: "Invalid event id",
      });
      return;
    }

    const organizerId = req.user?.id;

    await EventServices.deleteEventFromDB(eventId, organizerId);

    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "Event Deleted Successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};
export const EventControllers = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
