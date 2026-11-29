import { Request, Response } from "express";
import sendResPonse from "../../utils/sendResponse";
import config from "../../config";
import { AuthServices } from "./auth.service";

const loginUser = async (req: Request, res: Response) => {
  try {
    const result = await AuthServices.loginUserIntoDB(req.body);
    sendResPonse(res, {
      statusCode: 200,
      success: true,
      message: "User Login Successfully",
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

export const AuthController = {
  loginUser,
};
