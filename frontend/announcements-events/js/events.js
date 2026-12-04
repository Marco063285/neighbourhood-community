// Events page: admins/leaders create, edit, delete; residents view and register.
const listEl = document.getElementById("list");
const dialog = document.getElementById("dialog");
const form = document.getElementById("form");
const F = form.elements;
const search = document.getElementById("search");
const filterWhen = document.getElementById("filterWhen");

const today = () => new Date().toISOString().slice(0, 10);

// Participant names: only Admins and Community Leaders can see them.
async function participants(e) {
  if (!e.registeredCount) return "none yet";
  try { return (await Store.registrations(e.id)).map(r => escapeHtml(r.userName)).join(", "); }
  catch { return `${e.registeredCount} registered`; }
}

async function renderList() {
  const q = search.value.trim().toLowerCase();
  const when = filterWhen.value;
  const events = (await Store.listEvents()).filter(e =>
    (when === "all" || (when === "upcoming" ? e.date >= today() : e.date < today())) &&
    (!q || e.title.toLowerCase().includes(q) || e.description.toLowerCase().includes(q) || e.location.toLowerCase().includes(q)));

  if (!events.length) { listEl.innerHTML = `<div class="empty">No events found.</div>`; return; }

  const manager = Store.canManage();
  const loggedIn = !!Store.currentUser().token;
  const cards = await Promise.all(events.map(async e => {
    const isRegistered = e.isRegistered;
    const isFull = e.capacity && e.registeredCount >= e.capacity;
    const isPast = e.date < today();
    const spots = e.capacity ? `${e.registeredCount} / ${e.capacity} registered` : `${e.registeredCount} registered`;

    let regButton = "";
    if (!isPast && !loggedIn) {
      regButton = `<a class="btn btn-primary" href="../auth/login.html">Log in to register</a>`;
    } else if (!isPast) {
      regButton = isRegistered
        ? `<button class="btn" data-unregister="${e.id}">Cancel my registration</button>`
        : `<button class="btn btn-primary" data-register="${e.id}" ${isFull ? "disabled" : ""}>${isFull ? "Event full" : "Register"}</button>`;
    }

    return `
      <article class="card">
        <h3>${escapeHtml(e.title)}</h3>
        <div class="meta">
          <span>📅 ${formatDate(e.date)} at ${escapeHtml(e.time)}</span>
          <span>📍 ${escapeHtml(e.location)}</span>
          <span>${spots}</span>
          ${isFull ? `<span class="badge full">Full</span>` : ""}
          ${isRegistered ? `<span class="badge">You're registered</span>` : ""}
        </div>
        <p>${escapeHtml(e.description)}</p>
        <div class="card-actions">
          ${regButton}
          <button class="btn admin-only" data-edit="${e.id}">Edit</button>
          <button class="btn btn-danger admin-only" data-delete="${e.id}">Delete</button>
        </div>
        ${manager ? `<div class="attendees">Participants: ${await participants(e)}</div>` : ""}
      </article>`;
  }));
  listEl.innerHTML = cards.join("");
}

function openForm(e = null) {
  form.reset();
  document.getElementById("formTitle").textContent = e ? "Edit event" : "New event";
  F.date.min = e ? "" : today();
  if (e) {
    F.id.value = e.id;
    F.title.value = e.title;
    F.description.value = e.description;
    F.location.value = e.location;
    F.date.value = e.date;
    F.time.value = e.time;
    F.capacity.value = e.capacity ?? "";
  }
  dialog.showModal();
}

form.addEventListener("submit", async ev => {
  ev.preventDefault();
  const data = {
    title: F.title.value.trim(),
    description: F.description.value.trim(),
    location: F.location.value.trim(),
    date: F.date.value,
    time: F.time.value,
    capacity: F.capacity.value ? Number(F.capacity.value) : null
  };
  if (F.id.value) data.id = Number(F.id.value);
  try {
    await Store.saveEvent(data);
    dialog.close();
    toast(data.id ? "Event updated" : "Event created");
    render();
  } catch (err) { toast(err.message, "error"); }
});

listEl.addEventListener("click", async ev => {
  const d = ev.target.dataset;
  try {
    if (d.register) { await Store.register(Number(d.register)); toast("You are registered!"); }
    else if (d.unregister) { await Store.unregister(Number(d.unregister)); toast("Registration cancelled"); }
    else if (d.edit) { openForm((await Store.listEvents()).find(e => e.id === Number(d.edit))); return; }
    else if (d.delete) {
      if (!confirm("Delete this event and all its registrations?")) return;
      await Store.deleteEvent(Number(d.delete)); toast("Event deleted");
    } else return;
    render();
  } catch (err) { toast(err.message, "error"); }
});

document.getElementById("newBtn").addEventListener("click", () => openForm());
document.getElementById("cancelBtn").addEventListener("click", () => dialog.close());
search.addEventListener("input", render);
filterWhen.addEventListener("change", render);

function render() {
  return renderList().catch(err => { listEl.innerHTML = `<div class="empty">${escapeHtml(err.message)}</div>`; });
}

initRoleSwitcher(render);
render();
