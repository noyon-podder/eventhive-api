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
import AppError from "../../errors/AppError";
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
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // 2. check the event organizer_id is not equal to the userId
    if (event.organizer_id === userId) {
      await pool.query("ROLLBACK");
      throw new AppError(403, "Organizers cannot book their own events");
    }

    // 3. Event date already passed
    if (new Date(event.date) <= new Date()) {
      throw new AppError(400, "Event date has already passed");
    }

    // 4. Check if available_seats >= tickets_booked
    if (event.available_seats < tickets_booked) {
      await pool.query("ROLLBACK");
      throw new AppError(400, "Insufficient seats available");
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

/*
  !Business Rules Of Cancel Booking:
  1. Find the booking by ID. If not found, return 404.
  2. Check booking ownership. If attendee_id !== req.user.id, return 403.
  3. If booking is already cancelled, return 409 Conflict.
  4. If the event date has already passed, return 400 Bad Request.
  5. Update booking status to 'cancelled'.
  6. Add tickets_booked back to the event's available_seats.
  7. Return the updated booking with a success response (200).
*/
const cancelBooking = async (userId: number, bookingId: number) => {
  try {
    await pool.query("BEGIN");

    // 1. Find the booking by ID
    const bookingResult = await pool.query(
      `SELECT * FROM bookings WHERE id = $1`,
      [bookingId],
    );

    if (bookingResult.rowCount === 0) {
      await pool.query("ROLLBACK");
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    // 2. Check booking ownership
    if (booking.attendee_id !== userId) {
      await pool.query("ROLLBACK");
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    // 3. Check if the booking is already cancelled
    if (booking.status === "cancelled") {
      await pool.query("ROLLBACK");
      throw new AppError(409, "Booking is already cancelled");
    }

    // 4. Check if the event date has already passed
    const eventResult = await pool.query(
      `SELECT date FROM events WHERE id = $1`,
      [booking.event_id],
    );

    if (eventResult.rowCount === 0) {
      await pool.query("ROLLBACK");
      throw new AppError(404, "Associated event not found");
    }

    const eventDate = new Date(eventResult.rows[0].date);
    if (eventDate <= new Date()) {
      await pool.query("ROLLBACK");
      throw new AppError(400, "Cannot cancel booking for past events");
    }

    // 5. Update booking status to 'cancelled'
    const updatedBookingResult = await pool.query(
      `UPDATE bookings
       SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

    // 6. Add tickets_booked back to the event's available_seats
    await pool.query(
      `UPDATE events
       SET available_seats = available_seats + $1,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await pool.query("COMMIT");

    return updatedBookingResult.rows[0];
  } catch (error) {
    await pool.query("ROLLBACK");
    throw error;
  }
};

export const BookingService = {
  createEventBookingIntoDb,
  getMyBookings,
  cancelBooking,
};
