// MEMBER 1 – Registration, login, current user
const express = require("express");
const bcrypt = require("bcryptjs");
const db = require("../db");
const { signToken, requireAuth } = require("../middleware/auth");

const router = express.Router();
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// What the frontend stores after login (key "nc_current_user").
function session(row) {
  const user = { id: row.id, name: `${row.first_name} ${row.last_name}`, role: row.role, email: row.email };
  return { ...user, token: signToken(user) };
}

// POST /api/auth/register – new residents always get the role "Resident".
router.post("/register", async (req, res) => {
  const b = req.body || {};
  const required = ["firstName", "lastName", "email", "password"];
  const missing = required.filter(f => !String(b[f] || "").trim());
  if (missing.length) return res.status(400).json({ error: `Missing fields: ${missing.join(", ")}` });
  if (!EMAIL.test(b.email.trim())) return res.status(400).json({ error: "Invalid email address." });
  if (String(b.password).length < 8) return res.status(400).json({ error: "Password must contain at least 8 characters." });

  const email = b.email.trim().toLowerCase();
  const [exists] = await db.query("SELECT id FROM users WHERE email = ?", [email]);
  if (exists.length) return res.status(409).json({ error: "An account with this email already exists." });

  const hash = await bcrypt.hash(String(b.password), 10);
  const [result] = await db.query(
    `INSERT INTO users (first_name, last_name, email, phone, address, house_number, neighbourhood, password_hash)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [b.firstName.trim(), b.lastName.trim(), email, b.phone || null, b.address || null,
     b.houseNumber || null, b.neighbourhood || null, hash]
  );
  const [rows] = await db.query("SELECT * FROM users WHERE id = ?", [result.insertId]);
  res.status(201).json(session(rows[0]));
});

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: "Email and password are required." });

  const [rows] = await db.query("SELECT * FROM users WHERE email = ? AND is_active = TRUE", [String(email).trim().toLowerCase()]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
    return res.status(401).json({ error: "Wrong email or password." });
  }
  res.json(session(user));
});

// GET /api/auth/me – profile of the logged-in user
router.get("/me", requireAuth, async (req, res) => {
  const [rows] = await db.query(
    `SELECT id, first_name AS firstName, last_name AS lastName, email, phone, address,
            house_number AS houseNumber, neighbourhood, role, created_at AS createdAt
     FROM users WHERE id = ?`, [req.user.id]);
  if (!rows.length) return res.status(404).json({ error: "User not found." });
  res.json(rows[0]);
});

module.exports = router;
