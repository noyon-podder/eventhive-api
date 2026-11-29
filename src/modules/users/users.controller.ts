import { Request, response, Response } from "express";
import sendResPonse from "../../utils/sendResponse";
import { UsersServices } from "./users.service";
import config from "../../config";
import { request } from "http";

// CREATE USER CONTROLLER
const createUser = async (req: Request, res: Response) => {
  try {
    const result = await UsersServices.createUsrIntoDb(req.body);
    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "User Create Successfully!",
      data: result,
    });
  } catch (error: any) {
    sendResPonse(res, {
      statusCode: 409,
      success: true,
      message:
        config.node_env === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};

// GET ALL USER CONTROLLER
const getAllUser = async (req: Request, res: Response) => {
  try {
    const result = await UsersServices.getAllUserInToDB();

    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "All user retrieve Successfully!",
      data: result,
    });
  } catch (error: any) {
    sendResPonse(res, {
      statusCode: 409,
      success: false,
      message:
        config.node_env === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};

export const UsersController = {
  createUser,
  getAllUser,
};
