import { Pool } from 'pg';
import config from '../app/config';

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
});

export const initDB = async () => {
  try {
    // Users Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'attendee',
        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW()
      )
    `);

    // Events Table
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events (
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(50) NOT NULL,
        date TIMESTAMP NOT NULL,
        location TEXT NOT NULL,

        total_seats INTEGER NOT NULL
          CHECK (total_seats > 0),

        available_seats INTEGER NOT NULL,

        price NUMERIC(10, 2) NOT NULL
          CHECK (price >= 0),

        organizer_id INT NOT NULL
          REFERENCES users(id),

        created_at TIMESTAMP NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMP NOT NULL DEFAULT NOW(),

        CONSTRAINT check_available_seats
          CHECK (
            available_seats >= 0
            AND available_seats <= total_seats
          )
      )
    `);

    //Bookings Table
    await pool.query(`
  CREATE TABLE IF NOT EXISTS bookings (
    id SERIAL PRIMARY KEY,
    event_id INT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    attendee_id INT NOT NULL REFERENCES users(id),
    tickets_booked INT NOT NULL CHECK (tickets_booked > 0),
    total_price NUMERIC(10, 2) NOT NULL CHECK (total_price >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'confirmed'
      CHECK (status IN ('confirmed', 'cancelled')),
    created_at TIMESTAMP NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP NOT NULL DEFAULT NOW()
  )
`);

    console.log('Neon DB Database Connection is Successful...');
  } catch (error) {
    console.log('Error Occurred in PGDB Connection:', error);
    throw new Error('Failed To Connect NeonDB');
  }
};

// // id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
