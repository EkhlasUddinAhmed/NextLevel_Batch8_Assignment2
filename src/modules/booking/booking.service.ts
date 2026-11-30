import status from 'http-status';
import { pool } from '../../db';
import type { TTicketBooking } from './booking.interface';
import AppError from '../../app/Errors/AppError';
import { EventService } from './../event/event.service';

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



export const BookingService = {
  createANewBookingIntoDB,
  getMyAllBookings,
};

/*

All My Bookings are: [
  {
    id: 3,
    event_id: 1,
    attendee_id: 2,
    tickets_booked: 10,
    total_price: '150000.00',
    status: 'confirmed',
    created_at: 2026-11-29T18:33:43.257Z,
    updated_at: 2026-11-29T18:33:43.257Z
  },
  {
    id: 2,
    event_id: 3,
    attendee_id: 2,
    tickets_booked: 10,
    total_price: '150000.00',
    status: 'confirmed',
    created_at: 2026-11-29T18:12:38.019Z,
    updated_at: 2026-11-29T18:12:38.019Z
  },
  {
    id: 1,
    event_id: 1,
    attendee_id: 2,
    tickets_booked: 5,
    total_price: '75000.00',
    status: 'confirmed',
    created_at: 2026-11-29T18:11:32.853Z,
    updated_at: 2026-11-29T18:11:32.853Z
  }
]





Booking Response will be....
[
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Masterclass",
        "date": "2026-12-10T10:00:00.000Z",
        "location": "Dhaka Tech Hub"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-11-15T11:15:00.000Z"
    }
  ]






{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-11-15T11:15:00.000Z",
    "updated_at": "2026-11-15T11:15:00.000Z"
  }
}

FRom Booking SErvice..events is: {
  id: 2,
  title: 'Contract Reformation Summit',
  description: 'Deep dive into enterprise TS patterns and modular design.',
  category: 'Legal',
  date: 2026-12-10T10:00:00.000Z,
  location: 'Chittagong High Court',
  total_seats: 100,
  available_seats: 100,
  price: '15000.00',
  organizer_id: 1,
  created_at: 2026-11-28T19:08:31.578Z,
  updated_at: 2026-11-28T19:08:31.578Z
}

*/
