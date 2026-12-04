// MySQL connection pool, shared by all routes.
const mysql = require("mysql2/promise");

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "neighbourhood_community",
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true // return DATE/DATETIME as text: no timezone surprises
});

module.exports = pool;
