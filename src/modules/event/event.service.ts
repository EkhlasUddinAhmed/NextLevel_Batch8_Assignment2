import status from 'http-status';
import AppError from '../../app/Errors/AppError';
import { pool } from '../../db';
import type { TEvent } from './event,interface';

const createANewEventIntoDB = async (payload: TEvent, organizerId: number) => {
  const { title, description, category, date, location, total_seats, price } =
    payload;

  const result = await pool.query(
    `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizerId,
    ],
  );

  return result.rows[0];
};

const getAllEventsFromDB = async () => {
  const result = await pool.query(`
    SELECT *
    FROM events
    ORDER BY created_at DESC

  `);

  return result.rows;
};

const getAEventFromDB = async (eventId: string) => {
  const evnId = Number(eventId);

  if (!Number.isSafeInteger(evnId) || evnId <= 0) {
    throw new AppError(400, 'Invalid Event ID');
  }

  const result = await pool.query(
    `
      SELECT *
      FROM events
      WHERE id = $1
    `,
    [eventId],
  );

  if (result.rowCount === 0) {
    throw new AppError(status.NOT_FOUND, ' event not found');
  }

  const organizer = await pool.query(
    `
      SELECT *
      FROM users
      WHERE id = $1
    `,
    [result.rows[0].organizer_id],
  );
  console.log('Organizer is:', organizer.rows[0]);
  const { id, name, email } = organizer.rows[0];
  const organizerInfo = {
    id,
    name,
    email,
  };

  return { ...result.rows[0], organizer: { ...organizerInfo } };
};

const updateAnEventIntoDB = async (
  id: string,
  payload: Partial<TEvent>,
  loggedUserId: number,
) => {
  const evnId = Number(id);

  if (!Number.isSafeInteger(evnId) || evnId <= 0) {
    throw new AppError(400, 'Invalid Event ID');
  }

  // At least one field is required
  if (Object.keys(payload).length === 0) {
    throw new AppError(
      status.BAD_REQUEST,
      'At least one field is required to update',
    );
  }

  const specificEvent = await pool.query(
    `
      SELECT *
      FROM events
      WHERE id = $1
    `,
    [evnId],
  );

  if (specificEvent.rowCount === 0) {
    throw new AppError(status.NOT_FOUND, 'event not found');
  }

  if (specificEvent.rows[0].organizer_id !== loggedUserId) {
    throw new AppError(status.FORBIDDEN, 'not the owner');
  }

  console.log('Found Event is:', specificEvent.rows[0]);

  let newAvailableSeats: number | null = null;
  let alreadySoldOutSeats: number | null = null;

  if (payload.total_seats !== undefined) {
    alreadySoldOutSeats =
      specificEvent.rows[0].total_seats - specificEvent.rows[0].available_seats;

    console.log({ alreadySoldOutSeats });

    newAvailableSeats = (payload.total_seats as number) - alreadySoldOutSeats;

    if (newAvailableSeats < 0) {
      throw new AppError(status.UNAUTHORIZED, `below tickets sold `);
    }
  }

  const { title, description, category, date, location, total_seats, price } =
    payload;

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
      title ?? null,
      description ?? null,
      category ?? null,
      date ?? null,
      location ?? null,
      total_seats ?? null,
      newAvailableSeats ?? null,
      price ?? null,
      evnId,
    ],
  );

  return result.rows[0];
};

const deleteEventFromDB = async (evId: string, loggedUserId: number) => {
  const eventId = Number(evId);
  if (!Number.isSafeInteger(eventId) || eventId <= 0) {
    throw new AppError(400, 'Invalid Event ID');
  }

  const eventResult = await pool.query(`SELECT id,organizer_id FROM events WHERE id = $1`, [
    eventId,
  ]);

  if (eventResult.rows.length === 0) {
    throw new AppError(status.NOT_FOUND, 'event not found');
  }

  // [ { id: 1, organizer_id: 1 } ]
  console.log("Event is:>>>>>>>>>>>>>>>>>>>>>>>>>",eventResult.rows[0].organizer_id,loggedUserId)

  if(eventResult.rows[0].organizer_id!==loggedUserId){
     throw new AppError(status.FORBIDDEN,"not the owner")
  }

  const bookingsFound = await pool.query(
    `
      SELECT id,status
      FROM bookings
      WHERE event_id = $1
        AND status = $2
    `,
    [eventId, 'confirmed'],
  );

  if (bookingsFound.rows.length > 0) {
    throw new AppError(
      status.BAD_REQUEST,
      'event has confirmed bookings',
    );
  }

   console.log(`Bookings with Particular event_id:${eventId}:`,bookingsFound.rows)
  const deleteEventResult = await pool.query(
    `
      DELETE FROM events
      WHERE id = $1
      RETURNING *
    `,
    [eventId],
  );

  return null
};

export const EventService = {
  createANewEventIntoDB,
  getAllEventsFromDB,
  getAEventFromDB,
  updateAnEventIntoDB,
  deleteEventFromDB,
};


/*

alauddin Token:eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwibmFtZSI6IkFsYSBVZGRpbiBBaG1lZCIsImVtYWlsIjoiYWxzQGdtYWlsLmNvbSIsInJvbGUiOiJvcmdhbml6ZXIiLCJpYXQiOjE3OTYwNTU1ODIsImV4cCI6MTc5NjY2MDM4Mn0.ZmbvuRH7z14b-6dgLJqenk_B8f5Md5TBJMjEMtPx5XA



Ekhlas Token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwibmFtZSI6IkVraGxhcyBVZGRpbiBBaG1lZCIsImVtYWlsIjoiZWtobGFzQGdtYWlsLmNvbSIsInJvbGUiOiJvcmdhbml6ZXIiLCJpYXQiOjE3OTYwNzYzNzksImV4cCI6MTc5NjY4MTE3OX0.XGLojJvgIbGlLd1XiGKujar9Awmwg2OUFfX9XecDSvs

*/
