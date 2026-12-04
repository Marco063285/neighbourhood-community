// MEMBER 2 – Events and registrations
const express = require("express");
const db = require("../db");
const { optionalAuth, requireAuth, requireRole, MANAGERS } = require("../middleware/auth");

const router = express.Router();

const SELECT = `
  SELECT e.id, e.title, e.description, e.location,
         e.event_date AS date, TIME_FORMAT(e.event_time, '%H:%i') AS time,
         e.capacity, e.created_by AS authorId, e.created_at AS createdAt,
         (SELECT COUNT(*) FROM event_registrations r WHERE r.event_id = e.id) AS registeredCount,
         EXISTS(SELECT 1 FROM event_registrations r WHERE r.event_id = e.id AND r.user_id = ?) AS isRegistered
  FROM events e`;

const toJson = r => ({ ...r, registeredCount: Number(r.registeredCount), isRegistered: !!r.isRegistered, createdAt: r.createdAt.replace(" ", "T") });

function validate(b) {
  for (const f of ["title", "description", "location", "date", "time"]) {
    if (!String(b[f] || "").trim()) return "Title, description, location, date and time are required.";
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.date) || !/^\d{2}:\d{2}/.test(b.time)) return "Invalid date or time.";
  if (b.capacity != null && b.capacity !== "" && !(Number(b.capacity) >= 1)) return "Capacity must be at least 1.";
  return null;
}
const capacityOf = b => (b.capacity == null || b.capacity === "" ? null : Number(b.capacity));

// GET /api/events – everyone; "isRegistered" is filled when logged in
router.get("/", optionalAuth, async (req, res) => {
  const [rows] = await db.query(`${SELECT} ORDER BY e.event_date, e.event_time`, [req.user?.id ?? 0]);
  res.json(rows.map(toJson));
});

// POST /api/events – Admin / Community Leader
router.post("/", requireRole(...MANAGERS), async (req, res) => {
  const b = req.body || {};
  const error = validate(b);
  if (error) return res.status(400).json({ error });
  const [result] = await db.query(
    `INSERT INTO events (title, description, location, event_date, event_time, capacity, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [b.title.trim(), b.description.trim(), b.location.trim(), b.date, b.time, capacityOf(b), req.user.id]);
  const [rows] = await db.query(`${SELECT} WHERE e.id = ?`, [req.user.id, result.insertId]);
  res.status(201).json(toJson(rows[0]));
});

// PUT /api/events/:id – Admin / Community Leader
router.put("/:id", requireRole(...MANAGERS), async (req, res) => {
  const b = req.body || {};
  const error = validate(b);
  if (error) return res.status(400).json({ error });
  const [result] = await db.query(
    `UPDATE events SET title = ?, description = ?, location = ?, event_date = ?, event_time = ?, capacity = ?
     WHERE id = ?`,
    [b.title.trim(), b.description.trim(), b.location.trim(), b.date, b.time, capacityOf(b), req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: "Event not found." });
  const [rows] = await db.query(`${SELECT} WHERE e.id = ?`, [req.user.id, req.params.id]);
  res.json(toJson(rows[0]));
});

// DELETE /api/events/:id – Admin / Community Leader (registrations are deleted too)
router.delete("/:id", requireRole(...MANAGERS), async (req, res) => {
  const [result] = await db.query("DELETE FROM events WHERE id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: "Event not found." });
  res.status(204).end();
});

// GET /api/events/:id/registrations – participant list, Admin / Community Leader
router.get("/:id/registrations", requireRole(...MANAGERS), async (req, res) => {
  const [rows] = await db.query(
    `SELECT r.id, r.user_id AS userId, CONCAT(u.first_name, ' ', u.last_name) AS userName, r.registered_at AS registeredAt
     FROM event_registrations r JOIN users u ON u.id = r.user_id
     WHERE r.event_id = ? ORDER BY r.registered_at`, [req.params.id]);
  res.json(rows);
});

// POST /api/events/:id/register – any logged-in user
router.post("/:id/register", requireAuth, async (req, res) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    const [events] = await conn.query("SELECT capacity, event_date < CURDATE() AS isPast FROM events WHERE id = ? FOR UPDATE", [req.params.id]);
    const event = events[0];
    if (!event) { await conn.rollback(); return res.status(404).json({ error: "Event not found." }); }
    if (event.isPast) {
      await conn.rollback(); return res.status(400).json({ error: "This event is already over." });
    }
    const [[{ n }]] = await conn.query("SELECT COUNT(*) AS n FROM event_registrations WHERE event_id = ?", [req.params.id]);
    if (event.capacity && n >= event.capacity) { await conn.rollback(); return res.status(409).json({ error: "This event is full." }); }
    await conn.query("INSERT INTO event_registrations (event_id, user_id) VALUES (?, ?)", [req.params.id, req.user.id]);
    await conn.commit();
    res.status(201).json({ ok: true });
  } catch (err) {
    await conn.rollback();
    if (err.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "You are already registered." });
    throw err;
  } finally {
    conn.release();
  }
});

// DELETE /api/events/:id/register – cancel my registration
router.delete("/:id/register", requireAuth, async (req, res) => {
  await db.query("DELETE FROM event_registrations WHERE event_id = ? AND user_id = ?", [req.params.id, req.user.id]);
  res.status(204).end();
});

module.exports = router;
