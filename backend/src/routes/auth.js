const express = require("express");
const bcrypt = require("bcryptjs");
const { pool } = require("../config/database");
const { asyncRoute, validEmail } = require("../utils/validation");

const router = express.Router();

router.get("/session", asyncRoute(async (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const result = await pool.query(
    "SELECT id, name, email FROM users WHERE id = $1",
    [req.session.userId],
  );
  const user = result.rows[0];
  if (!user) {
    return req.session.destroy((error) => {
      if (error) return res.status(500).json({ error: "Could not clear the expired session." });
      res.json({ user: null });
    });
  }
  res.json({ user });
}));

router.post("/signup", asyncRoute(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (typeof name !== "string" || name.trim().length < 2 || name.trim().length > 80) {
    return res.status(400).json({ error: "Name must be between 2 and 80 characters." });
  }
  if (!validEmail(email)) return res.status(400).json({ error: "Enter a valid email address." });
  if (typeof password !== "string" || password.length < 8 || password.length > 72) {
    return res.status(400).json({ error: "Password must be between 8 and 72 characters." });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let user;
  try {
    const result = await pool.query(
      "INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email",
      [name.trim(), email.trim().toLowerCase(), passwordHash],
    );
    user = result.rows[0];
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "An account with that email already exists." });
    }
    throw error;
  }

  req.session.regenerate((error) => {
    if (error) return res.status(500).json({ error: "Could not create a secure session." });
    req.session.userId = user.id;
    res.status(201).json({ user });
  });
}));

router.post("/login", asyncRoute(async (req, res) => {
  const { email, password } = req.body || {};
  if (!validEmail(email) || typeof password !== "string") {
    return res.status(400).json({ error: "Enter a valid email and password." });
  }
  const result = await pool.query(
    "SELECT id, name, email, password_hash FROM users WHERE email = $1",
    [email.trim().toLowerCase()],
  );
  const user = result.rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  req.session.regenerate((error) => {
    if (error) return res.status(500).json({ error: "Could not create a secure session." });
    req.session.userId = user.id;
    res.json({ user: { id: user.id, name: user.name, email: user.email } });
  });
}));

router.post("/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) return res.status(500).json({ error: "Could not log out. Please try again." });
    res.clearCookie("carepoint.sid", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    });
    res.json({ ok: true });
  });
});

module.exports = router;
