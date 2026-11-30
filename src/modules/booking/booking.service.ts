import status from 'http-status';
import { pool } from '../../db';
import type { TTicketBooking } from './booking.interface';
import AppError from '../../app/Errors/AppError';

const createANewBookingIntoDB = async (
  payload: TTicketBooking,
  loggedUserId: number,
) => {
  const result = await pool.query(
    `
      SELECT *
      FROM events
      WHERE id = $1
    `,
    [payload.event_id],
  );

  if (result.rowCount === 0) {
    throw new AppError(status.NOT_FOUND, ' event not found');
  }

  if (result.rows[0].organizer_id === loggedUserId) {
    throw new AppError(
      status.FORBIDDEN,
      ' organizers cannot book their own events',
    );
  }

  if (result.rows[0].date.getTime() <= Date.now()) {
    throw new AppError(
      status.BAD_REQUEST,
      'Event date and time have already passed',
    );
  }

  if (result.rows[0].available_seats < payload.tickets_booked) {
    throw new AppError(
      status.BAD_REQUEST,
      `Sold Out / Insufficient seats.Only ${result.rows[0].available_seats} are available`,
    );
  }

  const totalPrice = result.rows[0].price * payload.tickets_booked;

  console.log('FRom Booking SErvice..events is:', result.rows[0], totalPrice);

  const newBookingResult = await pool.query(
    `
    INSERT INTO bookings (
      event_id,
      attendee_id,
      tickets_booked,
      total_price
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `,
    [payload.event_id, loggedUserId, payload.tickets_booked, totalPrice],
  );

  if (newBookingResult.rowCount === 0) {
    throw new AppError(500, 'Failed To Book Event..!! Please try again');
  }

  const presentAvailableSeats =
    result.rows[0].available_seats - payload.tickets_booked;

  console.log({ presentAvailableSeats });

  const updateEventResult = await pool.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `,
    [
      null,
      null,
      null,
      null,
      null,
      null,
      presentAvailableSeats,
      null,
      payload.event_id,
    ],
  );

  return newBookingResult.rows[0];
};

const getMyAllBookings = async (loggedUser: number) => {
  // Fetch from Bookings......
  const allMyBokingsResult = await pool.query(
    `
    SELECT * FROM bookings WHERE attendee_id=$1
    ORDER BY created_at DESC
    `,
    [loggedUser],
  );

  // console.log('All My Bookings are:', allMyBokingsResult.rows);

  const reshuffleMyBookings = await Promise.all(
    allMyBokingsResult.rows.map(async (booking) => {
      const { attendee_id, updated_at, event_id, ...remaningBookingFields } =
        booking;

      const eventResult = await pool.query(
        `
      SELECT id,title, date, location FROM events
      WHERE  id=$1

      `,
        [event_id],
      );
      const { id, title, date, location } = eventResult.rows[0];
      return { ...remaningBookingFields, event: { id, title, date, location } };
    }),
  );

  console.log({ reshuffleMyBookings });

  return reshuffleMyBookings;
};

const cancelMyBooking = async (bookingId: string, loggedUser: number) => {
  const bookedId = Number(bookingId);

  if (!Number.isSafeInteger(bookedId) || bookedId <= 0) {
    throw new AppError(400, 'Invalid Booking ID');
  }

  const bookingResult = await pool.query(
    `
      SELECT * FROM bookings
      WHERE id=$1
    `,
    [bookedId],
  );

  if (bookingResult.rowCount === 0) {
    throw new AppError(status.NOT_FOUND, 'Booking Not Found');
  }

  if (bookingResult.rows[0].attendee_id !== loggedUser) {
    throw new AppError(
      status.FORBIDDEN,
      'Forbidden Access..!!booking belongs to another user ',
    );
  }

  if (bookingResult.rows[0].status === 'cancelled') {
    throw new AppError(
      status.CONFLICT,
      'This Booking has already been cancelled..!!',
    );
  }

  const eventResult = await pool.query(
    `
      SELECT date,available_seats FROM events WHERE id=$1
    `,
    [bookingResult.rows[0].event_id],
  );

  console.log(
    'FRom Cancelling Booking, Event is  is:>>>>>>>>>>>>>>>>>>>',
    eventResult.rows[0],
    bookingResult.rows[0].tickets_booked,
  );

  if (eventResult.rows[0].date.getTime() <= Date.now()) {
    throw new AppError(
      status.BAD_REQUEST,
      'Booking cannot be cancelled after the event has started',
    );
  }

  const new_available_seats =
    eventResult.rows[0].available_seats + bookingResult.rows[0].tickets_booked;

  console.log({
    new_available_seats,
    ticketsBooked: bookingResult.rows[0].tickets_booked,
  });

  const updateBookingResult = await pool.query(
    `
    UPDATE bookings
    SET
      event_id = COALESCE($1, event_id),
      attendee_id = COALESCE($2, attendee_id),
      tickets_booked = COALESCE($3, tickets_booked),
      total_price = COALESCE($4, total_price),
      status = COALESCE($5, status),
      updated_at = NOW()
    WHERE id = $6
    RETURNING *
  `,
    [null, null, null, null, 'cancelled', bookedId],
  );

  if (updateBookingResult.rowCount === 0) {
    throw new AppError(
      500,
      'Server Error: Failed to Cancel Booking..!! Try Again',
    );
  }

  const result = await pool.query(
    `
      UPDATE events
      SET
        title = COALESCE($1, title),
        description = COALESCE($2, description),
        category = COALESCE($3, category),
        date = COALESCE($4, date),
        location = COALESCE($5, location),
        total_seats = COALESCE($6, total_seats),
        available_seats = COALESCE($7, available_seats),
        price = COALESCE($8, price),
        updated_at = NOW()
      WHERE id = $9
      RETURNING *
    `,
    [
      null,
      null,
      null,
      null,
      null,
      null,
      new_available_seats,
      null,
      bookingResult.rows[0].event_id,
    ],
  );

  return updateBookingResult.rows[0];
};

export const BookingService = {
  createANewBookingIntoDB,
  getMyAllBookings,
  cancelMyBooking,
};
