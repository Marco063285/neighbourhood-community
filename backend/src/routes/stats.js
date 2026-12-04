// MEMBER 4 – Numbers for the admin dashboard
const express = require("express");
const db = require("../db");

const router = express.Router();

// GET /api/stats
router.get("/", async (req, res) => {
  const [[counts]] = await db.query(`
    SELECT
      (SELECT COUNT(*) FROM users WHERE role = 'Resident')                 AS residents,
      (SELECT COUNT(*) FROM announcements)                                  AS announcements,
      (SELECT COUNT(*) FROM events)                                         AS events,
      (SELECT COUNT(*) FROM events WHERE event_date >= CURDATE())           AS upcomingEvents,
      (SELECT COUNT(*) FROM complaints)                                     AS complaints,
      (SELECT COUNT(*) FROM complaints WHERE status <> 'Resolved')          AS openComplaints,
      (SELECT COUNT(*) FROM security_incidents)                             AS incidents`);
  const stats = Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, Number(v)]));

  // Latest activity across modules, for the dashboard table
  const [activities] = await db.query(`
    (SELECT title AS activity, 'Announcement' AS type, created_at AS date FROM announcements)
    UNION ALL
    (SELECT title, 'Event', created_at FROM events)
    UNION ALL
    (SELECT title, 'Complaint', created_at FROM complaints)
    ORDER BY date DESC LIMIT 6`);

  res.json({ ...stats, activities });
});

module.exports = router;
