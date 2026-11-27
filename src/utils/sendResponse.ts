import { Response } from "express";
import { ApiResponse, SendResponseOptions } from "../types";

const sendResPonse = <T>(
  res: Response,
  options: ApiResponse<T>,
): Response<SendResponseOptions<T>> => {
  const { statusCode, success, message, data, meta } = options;

  return res.status(statusCode).json({
    success,
    message,
    data,
    meta,
  });
};

export default sendResPonse;
