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

// TODO >>>>> DELETE EVENTS 

export const EventService = {
  createANewEventIntoDB,
  getAllEventsFromDB,
  getAEventFromDB,
  updateAnEventIntoDB,
};

/*



Found Event is: {
  id: 4,
  title: 'Limitation Acts',
  description: 'Deep dive into enterprise TS patterns and modular design.',
  category: 'Legal',
  date: 2026-12-10T10:00:00.000Z,
  location: 'Chittagong High Court',
  total_seats: 100,
  available_seats: 100,
  price: '15000.00',
  organizer_id: 2,
  created_at: 2026-11-29T14:17:44.829Z,
  updated_at: 2026-11-29T14:38:43.539Z
}



Organizer is: {
  id: 1,
  name: 'Ala Uddin Ahmed',
  email: 'als@gmail.com',
  password: '$2b$12$dr6WcLPYzaBkCeqSgsB8t.5tGc2Xpdv2110bBgvl32.FBl8RHb3fO',
  role: 'organizer',
  created_at: 2026-11-28T15:11:19.122Z,
  updated_at: 2026-11-28T15:11:19.122Z
}




{
  command: 'SELECT',
  rowCount: 1,
  oid: null,
  rows: [
    {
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
  ],

*/
