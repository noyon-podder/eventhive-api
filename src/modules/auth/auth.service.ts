import bcrypt from "bcryptjs";
import { pool } from "../../db";
import { LoginData } from "./auth.type";
import jwt, { SignOptions } from "jsonwebtoken";
import config from "../../config";
import AppError from "../../errors/AppError";

const loginUserIntoDB = async (payload: LoginData) => {
  const { email, password } = payload;

  const options: SignOptions = {
    expiresIn: config.access_token_expires_in as NonNullable<
      SignOptions["expiresIn"]
    >,
  };

  const users = await pool.query(`SELECT * FROM users WHERE email=$1`, [email]);

  if (users.rowCount === 0) {
    throw new AppError(401, "Invalid Credentials!!");
  }

  // CHECK PASSWORD
  const matchPassword = await bcrypt.compare(password, users.rows[0].password);
  if (!matchPassword) {
    throw new AppError(401, "Password wrong!!");
  }

  const jwtPayload = {
    id: users.rows[0].id,
    name: users.rows[0].name,
    email: users.rows[0].email,
    role: users.rows[0].role,
  };

  const accessToken = jwt.sign(
    jwtPayload,
    config.access_token as string,
    options,
  );

  delete users.rows[0].password;

  return { token: accessToken, users: users.rows[0] };
};

export const AuthServices = {
  loginUserIntoDB,
};
