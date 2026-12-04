// Login check with JSON Web Tokens.
// The frontend sends:  Authorization: Bearer <token>
const jwt = require("jsonwebtoken");

const SECRET = () => process.env.JWT_SECRET || "dev-secret-change-me";

function signToken(user) {
  return jwt.sign({ id: user.id, name: user.name, role: user.role }, SECRET(), { expiresIn: "8h" });
}

function readUser(req) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return null;
  try { return jwt.verify(token, SECRET()); } catch { return null; }
}

// Adds req.user if a valid token is sent, but never blocks the request.
function optionalAuth(req, res, next) {
  req.user = readUser(req);
  next();
}

// Blocks the request if the user is not logged in.
function requireAuth(req, res, next) {
  req.user = readUser(req);
  if (!req.user) return res.status(401).json({ error: "Please log in first." });
  next();
}

// Blocks the request if the user does not have one of the roles.
function requireRole(...roles) {
  return (req, res, next) => {
    requireAuth(req, res, () => {
      if (!roles.includes(req.user.role)) {
        return res.status(403).json({ error: "You are not allowed to do this." });
      }
      next();
    });
  };
}

const MANAGERS = ["Admin", "Community Leader"];

module.exports = { signToken, optionalAuth, requireAuth, requireRole, MANAGERS };
