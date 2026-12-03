/*
 * Data layer for Member 2 (Announcements & Events).
 * Today: saves to localStorage so the module works with no backend.
 * Later: replace the body of each function with fetch() calls to the
 * shared API (see README "Integration"). The pages never touch storage
 * directly, so nothing else has to change.
 */
const Store = (() => {
  const KEYS = { ann: "nc_announcements", evt: "nc_events", reg: "nc_registrations", user: "nc_current_user" };

  function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
  }
  const newId = () => Date.now() + Math.floor(Math.random() * 1000);
  const now = () => new Date().toISOString();

  // ---- Current user (owned by Member 1; mocked here) ----
  // Roles match the brief: Admin, Community Leader, Resident.
  function currentUser() {
    return read(KEYS.user, { id: 1, name: "Demo Admin", role: "Admin" });
  }
  function setRole(role) {
    const names = { "Admin": "Demo Admin", "Community Leader": "Demo Leader", "Resident": "Demo Resident" };
    const ids = { "Admin": 1, "Community Leader": 2, "Resident": 3 };
    write(KEYS.user, { id: ids[role], name: names[role], role });
  }
  const canManage = (u = currentUser()) => u.role === "Admin" || u.role === "Community Leader";

  // ---- Seed demo data on first run ----
  function seed() {
    if (read(KEYS.ann, null) === null) {
      write(KEYS.ann, [
        { id: 101, title: "Water cut on Saturday", content: "Water will be cut from 8:00 to 14:00 for pipe repairs. Please store water on Friday.", category: "Urgent", pinned: true, authorId: 1, authorName: "Demo Admin", createdAt: now(), updatedAt: now() },
        { id: 102, title: "Neighbourhood clean-up results", content: "Thank you to the 40 residents who joined last week's clean-up.", category: "General", pinned: false, authorId: 2, authorName: "Demo Leader", createdAt: now(), updatedAt: now() }
      ]);
    }
    if (read(KEYS.evt, null) === null) {
      const inDays = d => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);
      write(KEYS.evt, [
        { id: 201, title: "Community meeting", description: "Monthly meeting to discuss security and road repairs.", location: "Community hall", date: inDays(5), time: "16:00", capacity: 60, authorId: 1, createdAt: now() },
        { id: 202, title: "Youth football tournament", description: "Teams of 7. Register to play or to volunteer.", location: "School field", date: inDays(12), time: "09:00", capacity: 20, authorId: 2, createdAt: now() }
      ]);
    }
    if (read(KEYS.reg, null) === null) write(KEYS.reg, []);
  }

  // ---- Announcements ----
  async function listAnnouncements() {
    return read(KEYS.ann, []).sort((a, b) => (b.pinned - a.pinned) || b.createdAt.localeCompare(a.createdAt));
  }
  async function saveAnnouncement(data) {
    if (!canManage()) throw new Error("Only administrators and community leaders can publish announcements.");
    const list = read(KEYS.ann, []);
    const u = currentUser();
    if (data.id) {
      const i = list.findIndex(a => a.id === data.id);
      if (i === -1) throw new Error("Announcement not found.");
      list[i] = { ...list[i], ...data, updatedAt: now() };
    } else {
      list.push({ ...data, id: newId(), authorId: u.id, authorName: u.name, createdAt: now(), updatedAt: now() });
    }
    write(KEYS.ann, list);
  }
  async function deleteAnnouncement(id) {
    if (!canManage()) throw new Error("Not allowed.");
    write(KEYS.ann, read(KEYS.ann, []).filter(a => a.id !== id));
  }

  // ---- Events ----
  async function listEvents() {
    return read(KEYS.evt, []).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  }
  async function saveEvent(data) {
    if (!canManage()) throw new Error("Only administrators and community leaders can manage events.");
    const list = read(KEYS.evt, []);
    if (data.id) {
      const i = list.findIndex(e => e.id === data.id);
      if (i === -1) throw new Error("Event not found.");
      list[i] = { ...list[i], ...data };
    } else {
      list.push({ ...data, id: newId(), authorId: currentUser().id, createdAt: now() });
    }
    write(KEYS.evt, list);
  }
  async function deleteEvent(id) {
    if (!canManage()) throw new Error("Not allowed.");
    write(KEYS.evt, read(KEYS.evt, []).filter(e => e.id !== id));
    write(KEYS.reg, read(KEYS.reg, []).filter(r => r.eventId !== id));
  }

  // ---- Event registration (participation) ----
  async function registrations(eventId) {
    return read(KEYS.reg, []).filter(r => r.eventId === eventId);
  }
  async function register(eventId) {
    const u = currentUser();
    const regs = read(KEYS.reg, []);
    const evt = read(KEYS.evt, []).find(e => e.id === eventId);
    if (!evt) throw new Error("Event not found.");
    if (regs.some(r => r.eventId === eventId && r.userId === u.id)) throw new Error("You are already registered.");
    if (evt.capacity && regs.filter(r => r.eventId === eventId).length >= evt.capacity) throw new Error("This event is full.");
    regs.push({ id: newId(), eventId, userId: u.id, userName: u.name, registeredAt: now() });
    write(KEYS.reg, regs);
  }
  async function unregister(eventId) {
    const u = currentUser();
    write(KEYS.reg, read(KEYS.reg, []).filter(r => !(r.eventId === eventId && r.userId === u.id)));
  }

  seed();
  return { currentUser, setRole, canManage, listAnnouncements, saveAnnouncement, deleteAnnouncement,
           listEvents, saveEvent, deleteEvent, registrations, register, unregister };
})();
