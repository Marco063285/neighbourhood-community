# Neighbourhood Community

DevOps Project – DevOps001

## Project Overview

Neighbourhood Community is a web application for residents and community managers. It brings resident accounts, community announcements, event participation, and neighbourhood activity summaries into one place. The repository contains a browser-based frontend, a Node.js API, and a MySQL schema intended for local development with XAMPP.

## Technology Used

- Frontend: HTML5, CSS3, and browser JavaScript. No frontend framework or Bootstrap dependency is used.
- Backend: Node.js 18 or newer, Express 5, and JavaScript using CommonJS modules.
- Database: MySQL with InnoDB and `utf8mb4`; XAMPP can provide the local MySQL server and phpMyAdmin.
- Database driver: `mysql2` promise API.
- Authentication: bcryptjs password hashing and JSON Web Tokens (`jsonwebtoken`).
- Other backend packages: `cors` and `dotenv`.
- Source control: Git and GitHub.

## What Is Implemented

- Registration creates resident accounts, hashes passwords, and validates required information.
- Login checks active accounts and returns a signed token; the API also provides the current user's profile.
- Announcements can be listed by everyone and managed by admins or community leaders.
- Events can be listed and managed by admins or community leaders. Signed-in users can register or cancel registration; managers can view participants. Registration enforces event capacity and prevents duplicate registrations.
- Dashboard statistics summarize residents, announcements, events, complaints, and security incidents, and include recent activity.
- The Express server serves the `frontend/` directory and exposes a health endpoint that checks database connectivity.
- The MySQL schema defines users, announcements, events, event registrations, complaints, and security incidents. The complaints and incident tables are present, but dedicated API routes for managing those records have not yet been added.

## Project Layout

```text
backend/
	src/                  Express server, database pool, middleware, and API routes
	.env.example          Local configuration template
	package.json          Backend dependencies and npm scripts
database/
	schema.sql            Creates the database and all six tables
	seed.sql              Optional demo users and sample community data
frontend/
	auth/                 Registration, login, and account pages
	announcements-events/ Announcement and event pages and browser scripts
	dashboard/            Dashboard page and statistics UI
	residents/            Resident, leader, and admin pages
```

## Run Locally on Windows with XAMPP

### 1. Create the database

1. Open the XAMPP Control Panel and start **MySQL**.
2. Open phpMyAdmin, usually at `http://localhost/phpmyadmin`.
3. Select **Import**, choose `database/schema.sql`, and run the import. The script creates the `neighbourhood_community` database and its tables.
4. To add the sample accounts and content, import `database/seed.sql` the same way after the schema.

**Warning:** `schema.sql` starts by dropping and recreating `neighbourhood_community`. Importing it again deletes the existing data in that database. Only do this when a reset is intended. Import `seed.sql` once after creating a fresh schema; running it again can create duplicate-data errors.

### 2. Configure and start the API

In PowerShell, from the project folder:

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm start
```

Edit `backend/.env` if your MySQL connection differs from the XAMPP defaults. Set `DB_HOST`, `DB_PORT`, `DB_USER`, and `DB_PASSWORD` for your MySQL server, and replace `JWT_SECRET` with a private random value. Do not commit the real `.env` file.

Open the application at `http://localhost:3000`. Check the API and database connection at `http://localhost:3000/api/health`; a healthy response reports both `server` and `database` as `ok`.

## Demo Accounts

Import `database/seed.sql` first. The seeded accounts use the password `Password123`:

| Email | Role |
|---|---|
| `admin@community.cm` | Admin |
| `leader@community.cm` | Community Leader |
| `resident@community.cm` | Resident |
| `resident2@community.cm` | Resident |

These are development-only accounts. Do not use the seeded credentials in a deployed environment.

## API Overview

| Method | Route | Purpose |
|---|---|---|
| `POST` | `/api/auth/register` | Register a resident |
| `POST` | `/api/auth/login` | Sign in and receive a token |
| `GET` | `/api/auth/me` | Get the signed-in user's profile |
| `GET` | `/api/announcements` | List announcements |
| `POST`, `PUT`, `DELETE` | `/api/announcements/:id` | Manage announcements (admin/community leader) |
| `GET` | `/api/events` | List events |
| `POST`, `PUT`, `DELETE` | `/api/events/:id` | Manage events (admin/community leader) |
| `GET` | `/api/events/:id/registrations` | List event participants (admin/community leader) |
| `POST`, `DELETE` | `/api/events/:id/register` | Register for or cancel an event |
| `GET` | `/api/stats` | Get dashboard counts and recent activity |
| `GET` | `/api/health` | Check server and MySQL connectivity |

Protected routes use `Authorization: Bearer <token>`. The frontend stores the signed-in session in browser `localStorage` under `nc_current_user`.

## Development Status

The resident/authentication, announcements, events, and dashboard paths have frontend and backend implementations. The database also has complaint and security-incident tables, while their dedicated management API and complete user workflows remain to be implemented. The application is a single Express server serving the frontend and API; it is not currently structured as microservices.