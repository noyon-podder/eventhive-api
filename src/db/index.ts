import { Pool } from "pg";
import config from "../config";

export const pool = new Pool({
  connectionString: config.db_url,
});

const initDB = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users(
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,

        role VARCHAR(20) NOT NULL DEFAULT 'attendee'
            CHECK (role IN ('attendee', 'organizer')),

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // CREATE TABLE IF NOT EXISTS events
    await pool.query(`
      CREATE TABLE IF NOT EXISTS events(
        id SERIAL PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT NOT NULL,
        category VARCHAR(100) NOT NULL,
        date TIMESTAMP NOT NULL,
        location VARCHAR(500) NOT NULL,

        total_seats INT NOT NULL
            CHECK (total_seats > 0),

        available_seats INT NOT NULL
            CHECK (available_seats >= 0),

        price DECIMAL(10, 2) NOT NULL
            CHECK (price >= 0),

        organizer_id INT NOT NULL
            REFERENCES users(id),

        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

        CHECK (available_seats <= total_seats)
      )
    `);
    console.log("💀💀 Connection to database💀");
  } catch (error: any) {
    console.error("Error connecting to the database:", error);
  }
};

export default initDB;
