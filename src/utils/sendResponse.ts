import { Response } from "express";

interface ApiResponse<T> {
  statusCode: number;
  success: boolean;
  message: string;
  data?: T | null;
  meta?: Record<string, unknown> | null;
}

interface SendResponseOptions<T> {
  success: boolean;
  message: string;
  data?: T | null;
  meta?: Record<string, unknown> | null;
}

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
