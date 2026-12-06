import { NextFunction, Request, Response } from "express";
import config from "../config";
import { TErrorSources } from "../types/error";
import AppError from "../errors/AppError";

const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  //setting default values
  let statusCode = 500;
  let message = "Something went wrong!";
  let errorSources: TErrorSources = [
    {
      path: "",
      message: "Something went wrong",
    },
  ];

  if (err instanceof AppError) {
    statusCode = err?.statusCode;
    message = err.message;
    errorSources = [
      {
        path: "",
        message: err?.message,
      },
    ];
  }
  return res.status(statusCode).json({
    success: false,
    message,
    errorSources,
    err: config.node_env === "development" ? err : "",
    stack: config.node_env === "development" ? err?.stack : null,
  });

  next();
};

export default globalErrorHandler;
