const express = require("express");
const { pool } = require("../config/database");
const { requireAuth } = require("../middleware/auth");
const {
  APPOINTMENT_SLOTS,
  asyncRoute,
  validAppointmentDate,
} = require("../utils/validation");

const router = express.Router();

router.post("/", requireAuth, asyncRoute(async (req, res) => {
  const { doctorId, date, time } = req.body || {};
  if (!Number.isInteger(doctorId) || !APPOINTMENT_SLOTS.includes(time) || !validAppointmentDate(date, time)) {
    return res.status(400).json({ error: "Choose a valid doctor, future date, and available time." });
  }
  try {
    const result = await pool.query(`
      INSERT INTO appointments (user_id, doctor_id, appointment_date, appointment_time)
      VALUES ($1, $2, $3::date, $4)
      RETURNING id
    `, [req.session.userId, doctorId, date, time]);
    const appointment = await pool.query(`
      SELECT a.id, a.appointment_date AS date, a.appointment_time AS time, a.status,
             d.id AS doctor_id, d.name AS doctor_name, d.specialization
      FROM appointments a JOIN doctors d ON d.id = a.doctor_id
      WHERE a.id = $1 AND a.user_id = $2
    `, [result.rows[0].id, req.session.userId]);
    res.status(201).json({ appointment: appointment.rows[0] });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "That time was just booked. Please choose another slot." });
    }
    if (error.code === "23503") {
      return res.status(400).json({ error: "That doctor could not be found." });
    }
    throw error;
  }
}));

router.get("/", requireAuth, asyncRoute(async (req, res) => {
  const result = await pool.query(`
    SELECT a.id, a.appointment_date AS date, a.appointment_time AS time, a.status,
           d.id AS doctor_id, d.name AS doctor_name, d.specialization, d.photo
    FROM appointments a JOIN doctors d ON d.id = a.doctor_id
    WHERE a.user_id = $1
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
  `, [req.session.userId]);
  res.json({ appointments: result.rows });
}));

router.patch("/:id/cancel", requireAuth, asyncRoute(async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid appointment." });
  const result = await pool.query(`
    UPDATE appointments SET status = 'cancelled'
    WHERE id = $1 AND user_id = $2 AND status = 'booked'
    RETURNING id
  `, [id, req.session.userId]);
  if (!result.rowCount) return res.status(404).json({ error: "Appointment not found or already cancelled." });
  res.json({ ok: true });
}));

module.exports = router;
