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

// GET ALL EVENTS FROM DATABASE and search event by title, category, description, location, date
const getAllEventsIntoDB = async (search?: string) => {
  const term = search?.trim();
  if (term) {
    const escaped = term.replace(/[\\%_]/g, "\\$&");
    const result = await pool.query(
      `
        SELECT * FROM events WHERE title ILIKE $1 OR category ILIKE $1 OR description ILIKE $1 OR location ILIKE $1 ORDER BY created_at DESC, id DESC
      `,
      [`%${escaped}%`],
    );
    return result.rows;
  }
  const result = await pool.query(`
    SELECT * FROM events ORDER BY created_at DESC, id DESC
  `);

  return result.rows;
};

// GET EVENT BY ID FROM DATABASE
const getEventByIdFromDB = async (eventId: string) => {
  const result = await pool.query(
    `
      SELECT * FROM events WHERE id = $1
    `,
    [eventId],
  );

  return result.rows[0];
};

export const EventServices = {
  createEventIntoDB,
  getAllEventsIntoDB,
  getEventByIdFromDB,
};
