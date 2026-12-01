import { pool } from "../../db";
import { CreateEventPayload } from "./event.type";

// CREATE A NEW EVENT AND THE EVENT CREATE BY ORGANIZER
const createEventIntoDB = async (
  payload: CreateEventPayload,
  organizerId: number,
) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
        INSERT INTO events (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
        VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *
      `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

export const EventServices = {
  createEventIntoDB,
};
