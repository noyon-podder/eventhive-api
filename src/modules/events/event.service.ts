import { pool } from "../../db";
import AppError from "../../errors/AppError";
import { UPDATABLE_FIELDS } from "./event.constant";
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

// UPDATE EVENT BY ID FROM DATABASE
const updateEventIntoDB = async (
  eventId: number,
  payload: Partial<CreateEventPayload>,
  organizerId: number,
) => {
  try {
    await pool.query("BEGIN");

    const existingEventResult = await pool.query(
      `
        SELECT * FROM events WHERE id = $1
      `,
      [eventId],
    );

    if (existingEventResult.rowCount === 0) {
      await pool.query("ROLLBACK");
      throw new AppError(404, "Event not found ");
    }
    if (existingEventResult.rows[0].organizer_id !== organizerId) {
      throw new AppError(403, "You are not allowed to update this event");
    }

    const setClauses: string[] = [];
    const values: unknown[] = [];

    for (const field of UPDATABLE_FIELDS) {
      if (payload[field] !== undefined) {
        values.push(payload[field]);
        setClauses.push(`${field} = $${values.length}`);
      }
    }

    // total_seats ashle available_seats = new_total - sold
    if (payload.total_seats !== undefined) {
      const soldResult = await pool.query(
        `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [eventId],
      );
      const sold: number = soldResult.rows[0].sold;
      const newAvailable = payload.total_seats - sold;

      if (newAvailable < 0) {
        throw new AppError(
          400,
          `total_seats cannot be less than tickets already sold (${sold})`,
        );
      }

      values.push(newAvailable);
      setClauses.push(`available_seats = $${values.length}`);
    }

    setClauses.push("updated_at = NOW()");

    values.push(eventId);
    const query = `
      UPDATE events
      SET ${setClauses.join(", ")}
      WHERE id = $${values.length}
      RETURNING *`;

    const updated = await pool.query(query, values);

    await pool.query("COMMIT");
    return updated.rows[0];
  } catch (error) {
    console.error("Error updating event:", error);
    await pool.query("ROLLBACK");
    throw error;
  }
};

// DELETE EVENT BY ID FROM DATABASE
const deleteEventFromDB = async (eventId: number, organizerId: number) => {
  try {
    await pool.query("BEGIN");

    const existingEventResult = await pool.query(
      `
        SELECT * FROM events WHERE id = $1
      `,
      [eventId],
    );

    if (existingEventResult.rowCount === 0) {
      await pool.query("ROLLBACK");
      throw new AppError(404, "Event not found");
    }

    if (existingEventResult.rows[0].organizer_id !== organizerId) {
      throw new AppError(403, "You are not allowed to delete this event");
    }

    await pool.query(
      `
        DELETE FROM events WHERE id = $1 AND organizer_id = $2
      `,
      [eventId, organizerId],
    );

    await pool.query("COMMIT");
  } catch (error) {
    await pool.query("ROLLBACK");
    throw error;
  }
};

export const EventServices = {
  createEventIntoDB,
  getAllEventsIntoDB,
  getEventByIdFromDB,
  updateEventIntoDB,
  deleteEventFromDB,
};
