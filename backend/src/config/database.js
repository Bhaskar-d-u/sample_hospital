const path = require("node:path");
const fs = require("node:fs");
const dotenv = require("dotenv");
const { Pool } = require("pg");

const backendEnv = path.resolve(__dirname, "../../.env");
const rootEnv = path.resolve(__dirname, "../../../.env");
const envFile = [backendEnv, rootEnv].find((candidate) => fs.existsSync(candidate)) || backendEnv;
dotenv.config({ path: envFile });

const pool = process.env.DATABASE_URL
  ? new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.PGSSL === "true" ? { rejectUnauthorized: true } : undefined,
  })
  : null;

if (pool) {
  pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL pool error:", error);
  });
}

const sampleDoctors = [
  [1, "Dr. Maya Chen", "General Medicine", "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=640&q=85", "MBBS, MD (Internal Medicine)", 12, "Thoughtful, preventive care for every stage of life."],
  [2, "Dr. James Wilson", "Cardiology", "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?auto=format&fit=crop&w=640&q=85", "MBBS, DM (Cardiology)", 15, "Specializes in heart health, prevention, and recovery."],
  [3, "Dr. Sofia Patel", "Dermatology", "https://images.unsplash.com/photo-1594824476967-48c8b964273f?auto=format&fit=crop&w=640&q=85", "MBBS, MD (Dermatology)", 9, "Personalized care for skin, hair, and nail concerns."],
  [4, "Dr. Daniel Brooks", "Pediatrics", "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=640&q=85", "MBBS, MD (Pediatrics)", 11, "Kind, family-centered care for infants and children."],
  [5, "Dr. Aisha Rahman", "Orthopedics", "https://images.unsplash.com/photo-1551601651-2a8555f1a136?auto=format&fit=crop&w=640&q=85", "MBBS, MS (Orthopedics)", 13, "Helping patients move comfortably through every season."],
  [6, "Dr. Elena Garcia", "General Medicine", "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=640&q=85", "MBBS, DNB (Family Medicine)", 8, "A practical, approachable partner in your health."],
  [7, "Dr. Noah Kim", "Cardiology", "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?auto=format&fit=crop&w=640&q=85", "MBBS, MD, DM (Cardiology)", 10, "Focused on compassionate, evidence-based heart care."],
  [8, "Dr. Olivia Martin", "Dermatology", "https://images.unsplash.com/photo-1582750433449-648ed127bb54?auto=format&fit=crop&w=640&q=85", "MBBS, MD (Dermatology)", 7, "Combines medical expertise with individualized treatment."],
  [9, "Dr. Ethan Lee", "Pediatrics", "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=640&q=85", "MBBS, DCH, DNB", 14, "Supports healthy growth with a reassuring approach."],
  [10, "Dr. Priya Nair", "Orthopedics", "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&w=640&q=85", "MBBS, MS (Orthopedics)", 6, "Special interest in joint care and sports injuries."],
];

async function initializeDatabase() {
  if (!pool) {
    throw new Error("DATABASE_URL is missing. Copy backend/.env.example to backend/.env and set your PostgreSQL connection string.");
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id BIGSERIAL PRIMARY KEY,
      name VARCHAR(80) NOT NULL,
      email VARCHAR(254) NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS doctors (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      specialization TEXT NOT NULL,
      photo TEXT NOT NULL,
      qualifications TEXT NOT NULL,
      experience INTEGER NOT NULL CHECK (experience >= 0),
      bio TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS appointments (
      id BIGSERIAL PRIMARY KEY,
      user_id BIGINT NOT NULL REFERENCES users(id),
      doctor_id INTEGER NOT NULL REFERENCES doctors(id),
      appointment_date DATE NOT NULL,
      appointment_time VARCHAR(5) NOT NULL,
      status VARCHAR(10) NOT NULL DEFAULT 'booked' CHECK (status IN ('booked', 'cancelled')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS one_active_booking_per_slot
      ON appointments (doctor_id, appointment_date, appointment_time)
      WHERE status = 'booked';
  `);

  for (const doctor of sampleDoctors) {
    await pool.query(`
      INSERT INTO doctors (id, name, specialization, photo, qualifications, experience, bio)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO NOTHING
    `, doctor);
  }
}

module.exports = { pool, initializeDatabase };
