import { Request, Response } from "express";
import sendResPonse from "../../utils/sendResponse";
import { UsersServices } from "./users.service";
import config from "../../config";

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
      statusCode: 200,
      success: true,
      message:
        config.node_env === "development"
          ? error.message
          : "Something went wrong",
    });
  }
};

export const UsersController = {
  createUser,
};
