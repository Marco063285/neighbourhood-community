# Backend – Neighbourhood Community API

Node.js + Express + MySQL (XAMPP). It serves the API **and** the website.

## Run it (Windows, VS Code terminal)

1. Start **MySQL** in the XAMPP Control Panel.
2. Create the database (first time, or to reset it), from the project folder:
   ```powershell
   C:\xampp\mysql\bin\mysql.exe -u root -e "source database/schema.sql"
   C:\xampp\mysql\bin\mysql.exe -u root -e "source database/seed.sql"
   ```
   (Or phpMyAdmin → **Import** → `schema.sql`, then `seed.sql`.)
3. Start the server:
   ```powershell
   cd backend
   copy .env.example .env      # first time only
   npm install                 # first time only
   npm start
   ```
4. Open **http://localhost:3000**

## Demo accounts (password: `Password123`)

| Email | Role |
|---|---|
| admin@community.cm | Admin |
| leader@community.cm | Community Leader |
| resident@community.cm | Resident |
| resident2@community.cm | Resident |

## API routes

| Method | Route | Who |
|---|---|---|
| POST | `/api/auth/register` | Everyone (creates a Resident) |
| POST | `/api/auth/login` | Everyone |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/announcements` | Everyone |
| POST · PUT · DELETE | `/api/announcements[/:id]` | Admin, Community Leader |
| GET | `/api/events` | Everyone |
| POST · PUT · DELETE | `/api/events[/:id]` | Admin, Community Leader |
| GET | `/api/events/:id/registrations` | Admin, Community Leader |
| POST · DELETE | `/api/events/:id/register` | Logged in |
| GET | `/api/stats` | Dashboard numbers |
| GET | `/api/health` | Checks server + database |

Login returns `{ id, name, role, email, token }`. The frontend saves it in
`localStorage` under `nc_current_user` and sends `Authorization: Bearer <token>`.

## Add your module (Member 3: complaints)

1. Copy `src/routes/announcements.js` to `src/routes/complaints.js` and adapt the SQL
   (tables `complaints` and `security_incidents` already exist in `database/schema.sql`).
2. Register it in `src/server.js`:
   `app.use("/api/complaints", require("./routes/complaints"));`
3. In the frontend, call it with `fetch` like `frontend/announcements-events/js/storage.js`.

## Files

```
backend/
├── .env.example          settings (copy to .env – never pushed)
├── package.json
└── src/
    ├── server.js         starts Express, serves frontend/
    ├── db.js             MySQL connection pool
    ├── middleware/auth.js  login tokens and role checks
    └── routes/           auth, announcements, events, stats
```
