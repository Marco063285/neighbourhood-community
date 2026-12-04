/*
 * Data layer for Member 2 (Announcements & Events).
 * All data now comes from the backend API (MySQL database).
 * Start the backend first:  cd backend  ->  npm start
 */
const Store = (() => {
  // Same server when the site is opened from http://localhost:3000,
  // otherwise (Live Server, double-click on the file) call it directly.
  const API = location.port === "3000" ? "/api" : "http://localhost:3000/api";
  const USER_KEY = "nc_current_user";
  const GUEST = { id: null, name: "Guest", role: "Guest", token: null };

  // ---- Current user (saved by the login page / the demo role switcher) ----
  function currentUser() {
    try { return JSON.parse(localStorage.getItem(USER_KEY)) || GUEST; }
    catch { return GUEST; }
  }
  const canManage = (u = currentUser()) => u.role === "Admin" || u.role === "Community Leader";

  // ---- One function for every API call ----
  async function api(path, options = {}) {
    const headers = { "Content-Type": "application/json" };
    const token = currentUser().token;
    if (token) headers.Authorization = `Bearer ${token}`;

    let res;
    try {
      res = await fetch(API + path, { ...options, headers, body: options.body && JSON.stringify(options.body) });
    } catch {
      throw new Error("Cannot reach the server. Start the backend (npm start) and MySQL in XAMPP.");
    }
    if (res.status === 401) {
      try { localStorage.removeItem(USER_KEY); } catch {}
      throw new Error("Please log in first.");
    }
    if (res.status === 204) return null;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || "Something went wrong.");
    return data;
  }

  // ---- Announcements ----
  const listAnnouncements = () => api("/announcements");
  const saveAnnouncement = data => data.id
    ? api(`/announcements/${data.id}`, { method: "PUT", body: data })
    : api("/announcements", { method: "POST", body: data });
  const deleteAnnouncement = id => api(`/announcements/${id}`, { method: "DELETE" });

  // ---- Events ----
  // Each event comes with registeredCount and isRegistered (for the current user).
  const listEvents = () => api("/events");
  const saveEvent = data => data.id
    ? api(`/events/${data.id}`, { method: "PUT", body: data })
    : api("/events", { method: "POST", body: data });
  const deleteEvent = id => api(`/events/${id}`, { method: "DELETE" });

  // ---- Event registration (participation) ----
  const registrations = eventId => api(`/events/${eventId}/registrations`); // Admin / Leader only
  const register = eventId => api(`/events/${eventId}/register`, { method: "POST" });
  const unregister = eventId => api(`/events/${eventId}/register`, { method: "DELETE" });

  return { API, currentUser, canManage, listAnnouncements, saveAnnouncement, deleteAnnouncement,
           listEvents, saveEvent, deleteEvent, registrations, register, unregister };
})();
