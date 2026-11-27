import type { RequestHandler } from "express";
import type { ZodType } from "zod";
import sendResPonse from "../utils/sendResponse";

const validateRequest = (schema: ZodType): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return sendResPonse(res, {
        statusCode: 400,
        success: false,
        message: "Validation failed",
        data: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req.body = result.data;

    next();
  };
};

export default validateRequest;
