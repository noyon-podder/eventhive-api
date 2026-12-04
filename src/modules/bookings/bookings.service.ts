/*
 * BUSINESS RULES:
 * 1. Find event by event_id; if not found, return 404.
 * 2. Prevent organizers from booking their own events (403).
 * 3. Reject bookings for past events (400).
 * 4. Check available seats; reject if insufficient (400).
 * 5. Calculate total_price = event.price * tickets_booked.
 * 6. Decrement available_seats by tickets_booked.
 * 7. Create booking with status 'confirmed'.
 */
import { pool } from "../../db";
import { BookEventPayload } from "./bookings.interface";

const createEventBookingIntoDb = async (
  payload: BookEventPayload,
  userId: number,
) => {
  try {
    const { event_id, tickets_booked } = payload;
    await pool.query("BEGIN");

    const eventResult = await pool.query(
      `
    SELECT * FROM events WHERE id = $1
    `,
      [event_id],
    );

    // 1/ Check if the event exists
    if (eventResult.rowCount === 0) {
      await pool.query("ROLLBACK");
      throw new Error("Event not found");
    }

    const event = eventResult.rows[0];

    // 2. check the event organizer_id is not equal to the userId
    if (event.organizer_id === userId) {
      await pool.query("ROLLBACK");
      throw new Error("Organizers cannot book their own events");
    }

    // 3. Event date already passed
    if (new Date(event.date) <= new Date()) {
      throw new Error("Event date has already passed");
    }

    // 4. Check if available_seats >= tickets_booked
    if (event.available_seats < tickets_booked) {
      await pool.query("ROLLBACK");
      throw new Error("Insufficient seats available");
    }

    // 5. Calculate total_price
    const total_price = (Number(event.price) * tickets_booked).toFixed(2);

    // 6. Decrement available seats
    await pool.query(
      `UPDATE events
       SET available_seats = available_seats - $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    // 7. Insert booking (status defaults to 'confirmed')
    const bookingResult = await pool.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING id, event_id, attendee_id, tickets_booked, total_price, status, created_at, updated_at`,
      [event_id, userId, tickets_booked, total_price],
    );

    await pool.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    await pool.query("ROLLBACK");
    throw error;
  }
};

// GET User bookings

const getMyBookings = async (userId: number) => {
  const result = await pool.query(
    `SELECT
        b.id,
        json_build_object(
          'id', e.id,
          'title', e.title,
          'date', e.date,
          'location', e.location
        ) AS event,
        b.tickets_booked,
        b.total_price,
        b.status,
        b.created_at
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [userId],
  );

  return result.rows;
};

export const BookingService = {
  createEventBookingIntoDb,
  getMyBookings,
};
