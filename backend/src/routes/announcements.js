// MEMBER 2 – Announcements
const express = require("express");
const db = require("../db");
const { requireRole, MANAGERS } = require("../middleware/auth");

const router = express.Router();
const CATEGORIES = ["General", "Urgent", "Security", "Events"];

const SELECT = `
  SELECT a.id, a.title, a.content, a.category, a.is_pinned AS pinned, a.author_id AS authorId,
         CONCAT(u.first_name, ' ', u.last_name) AS authorName,
         a.created_at AS createdAt, a.updated_at AS updatedAt
  FROM announcements a JOIN users u ON u.id = a.author_id`;

const toJson = r => ({ ...r, pinned: !!r.pinned, createdAt: r.createdAt.replace(" ", "T"), updatedAt: r.updatedAt.replace(" ", "T") });

function validate(b) {
  if (!String(b.title || "").trim() || !String(b.content || "").trim()) return "Title and content are required.";
  if (b.category && !CATEGORIES.includes(b.category)) return "Invalid category.";
  return null;
}

// GET /api/announcements – everyone can read
router.get("/", async (req, res) => {
  const [rows] = await db.query(`${SELECT} ORDER BY a.is_pinned DESC, a.created_at DESC, a.id DESC`);
  res.json(rows.map(toJson));
});

// POST /api/announcements – Admin / Community Leader
router.post("/", requireRole(...MANAGERS), async (req, res) => {
  const b = req.body || {};
  const error = validate(b);
  if (error) return res.status(400).json({ error });
  const [result] = await db.query(
    "INSERT INTO announcements (title, content, category, is_pinned, author_id) VALUES (?, ?, ?, ?, ?)",
    [b.title.trim(), b.content.trim(), b.category || "General", !!b.pinned, req.user.id]);
  const [rows] = await db.query(`${SELECT} WHERE a.id = ?`, [result.insertId]);
  res.status(201).json(toJson(rows[0]));
});

// PUT /api/announcements/:id – Admin / Community Leader
router.put("/:id", requireRole(...MANAGERS), async (req, res) => {
  const b = req.body || {};
  const error = validate(b);
  if (error) return res.status(400).json({ error });
  const [result] = await db.query(
    "UPDATE announcements SET title = ?, content = ?, category = ?, is_pinned = ? WHERE id = ?",
    [b.title.trim(), b.content.trim(), b.category || "General", !!b.pinned, req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: "Announcement not found." });
  const [rows] = await db.query(`${SELECT} WHERE a.id = ?`, [req.params.id]);
  res.json(toJson(rows[0]));
});

// DELETE /api/announcements/:id – Admin / Community Leader
router.delete("/:id", requireRole(...MANAGERS), async (req, res) => {
  const [result] = await db.query("DELETE FROM announcements WHERE id = ?", [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ error: "Announcement not found." });
  res.status(204).end();
});

module.exports = router;
