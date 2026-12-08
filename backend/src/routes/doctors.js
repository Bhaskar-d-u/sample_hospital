const express = require("express");
const { pool } = require("../config/database");
const {
  APPOINTMENT_SLOTS,
  SPECIALIZATIONS,
  asyncRoute,
  validAppointmentDate,
  validDate,
} = require("../utils/validation");

const router = express.Router();

router.get("/", asyncRoute(async (req, res) => {
  const specialization = req.query.specialization;
  if (specialization && !SPECIALIZATIONS.includes(specialization)) {
    return res.status(400).json({ error: "Choose a valid specialization." });
  }
  const result = specialization
    ? await pool.query(
      "SELECT * FROM doctors WHERE specialization = $1 ORDER BY name",
      [specialization],
    )
    : await pool.query("SELECT * FROM doctors ORDER BY specialization, name");
  res.json({ doctors: result.rows, specializations: SPECIALIZATIONS, slots: APPOINTMENT_SLOTS });
}));

router.get("/availability", asyncRoute(async (req, res) => {
  const doctorId = Number(req.query.doctorId);
  const { date } = req.query;
  if (!Number.isInteger(doctorId) || !validDate(date)) {
    return res.status(400).json({ error: "Choose a valid doctor and future date." });
  }
  const doctor = await pool.query("SELECT id FROM doctors WHERE id = $1", [doctorId]);
  if (!doctor.rowCount) return res.status(400).json({ error: "That doctor could not be found." });

  const result = await pool.query(`
    SELECT appointment_time FROM appointments
    WHERE doctor_id = $1 AND appointment_date = $2::date AND status = 'booked'
  `, [doctorId, date]);
  const bookedSlots = new Set(result.rows.map((appointment) => appointment.appointment_time));
  const slots = APPOINTMENT_SLOTS.filter((slot) =>
    !bookedSlots.has(slot) && validAppointmentDate(date, slot));
  res.json({ slots });
}));

module.exports = router;
