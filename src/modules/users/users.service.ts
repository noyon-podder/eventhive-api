import { pool } from "../../db";
import { IUser } from "./users.type";
import bcrypt from "bcryptjs";

const createUsrIntoDb = async (payload: IUser) => {
  const { name, email, password, role } = payload;

  const hashedPassword = await bcrypt.hash(password, 10);

  const result = await pool.query(
    `
      INSERT INTO users(name, email, password, role)
      VALUES($1, $2, $3, $4) RETURNING *
    `,
    [name, email, hashedPassword, role],
  );

  delete result.rows[0].password;

  return result.rows[0];
};

// gerAllUserInDB services
const getAllUserInToDB = async () => {
  const result = await pool.query(`SELECT * FROM users`);

  return result.rows;
};

export const UsersServices = {
  createUsrIntoDb,
  getAllUserInToDB,
};
