import { NextFunction, Request, Response } from "express";
import { Role } from "../modules/auth/auth.type";
import sendResPonse from "../utils/sendResponse";
import jwt, { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { pool } from "../db";

const auth = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const header = req.headers.authorization?.trim();

      if (!header) {
        return sendResPonse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorize user",
        });
      }

      const token = header?.startsWith("Bearer") ? header?.slice(7) : header;
      if (!token) {
        return sendResPonse(res, {
          statusCode: 401,
          success: false,
          message: "Unauthorize user",
        });
      }

      const decode = jwt.verify(
        token as string,
        config.access_token as string,
      ) as JwtPayload;
      // const userEmail = decode?.email;
      const decodeId = decode?.id;

      const user = await pool.query(`SELECT * FROM users WHERE id=$1`, [
        decodeId,
      ]);

      if (user.rowCount === 0) {
        return sendResPonse(res, {
          statusCode: 404,
          success: false,
          message: "User not found",
        });
      }
      const userRole = user.rows[0].role;

      // CHECK THE USER ROLE IS MATCH
      if (roles.length && !roles.includes(userRole)) {
        return sendResPonse(res, {
          statusCode: 403,
          success: false,
          message: "Forbidden Access!",
        });
      }

      req.user = decode;
      next();
    } catch (error: any) {
      next(error);
    }
  };
};

export default auth;
