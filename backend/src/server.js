// Neighbourhood Community – backend entry point
// Start with:  npm start   then open http://localhost:3000
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env"), quiet: true });

const express = require("express");
const cors = require("cors");
const db = require("./db");

const app = express();
app.use(cors());              // allows Live Server (port 5500) to call the API
app.use(express.json());

// API routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/announcements", require("./routes/announcements"));
app.use("/api/events", require("./routes/events"));
app.use("/api/stats", require("./routes/stats"));

// Health check: is the server up and can it reach MySQL?
app.get("/api/health", async (req, res) => {
  try { await db.query("SELECT 1"); res.json({ server: "ok", database: "ok" }); }
  catch (err) { res.status(500).json({ server: "ok", database: "error", detail: err.code }); }
});

app.use("/api", (req, res) => res.status(404).json({ error: "Route not found." }));

// The website itself (frontend folder) at http://localhost:3000
app.use(express.static(path.join(__dirname, "..", "..", "frontend")));

// Errors: log them, answer with a short message
app.use((err, req, res, next) => {
  console.error(err);
  if (err.code === "ECONNREFUSED") return res.status(503).json({ error: "Database not reachable. Is MySQL started in XAMPP?" });
  res.status(500).json({ error: "Server error." });
});

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, async () => {
  console.log(`Server running:  http://localhost:${PORT}`);
  try {
    await db.query("SELECT 1");
    console.log(`Database:        connected to "${process.env.DB_NAME || "neighbourhood_community"}"`);
  } catch (err) {
    console.log(`Database:        NOT connected (${err.code}). Start MySQL in XAMPP and import database/schema.sql.`);
  }
  if (!process.env.JWT_SECRET) console.log("Warning:         JWT_SECRET is not set in backend/.env");
});
