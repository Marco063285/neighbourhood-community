# Member 2 – Announcements & Events

Module of the **Neighbourhood Community Web Application** (group DevOps001).
HTML, CSS and JavaScript. Data is stored in the MySQL database through the backend API (`backend/`).

## What it does

| Feature (from the brief) | Where |
|---|---|
| Admins / Community Leaders publish community news | `announcements.html` → "+ New announcement" |
| Edit, delete, pin, categorise announcements | Announcement cards (admin only) |
| Residents read and search announcements | `announcements.html` |
| Create and manage events | `events.html` → "+ New event" |
| Residents view upcoming events | `events.html` (filter: Upcoming / Past / All) |
| Residents register / cancel participation | "Register" button, with capacity limit |
| Admins see who is registered | Participant list under each event |

## Run it

Start MySQL (XAMPP) and the backend (`cd backend` → `npm start`), then open
http://localhost:3000/announcements-events/announcements.html.
Use **Demo login** in the menu to test as Admin, Community Leader or Resident.

## Files

```
announcements.html     events.html
css/style.css
js/storage.js          ← all API calls (fetch)
js/common.js           ← helpers (escape, dates, toast)
js/announcements.js    js/events.js
```

## Integration with the other members

- **Member 1:** login saves `{ id, name, role, token }` in `localStorage` (`nc_current_user`); this module reads it.
- **Database:** tables `announcements`, `events`, `event_registrations` in `database/schema.sql`.
- **API routes:** see `backend/README.md`.

## Git workflow

```bash
git checkout main && git pull
git checkout -b feature/announcements-events
# copy this folder into the repo, then:
git add .
git commit -m "Add announcements and events module (Member 2)"
git push -u origin feature/announcements-events
# open a Pull Request to main on GitHub
```
