// Announcements page: residents read, admins/leaders publish, edit, delete.
const listEl = document.getElementById("list");
const dialog = document.getElementById("dialog");
const form = document.getElementById("form");
const F = form.elements;
const search = document.getElementById("search");
const filterCategory = document.getElementById("filterCategory");

async function renderList() {
  const q = search.value.trim().toLowerCase();
  const cat = filterCategory.value;
  const items = (await Store.listAnnouncements()).filter(a =>
    (!cat || a.category === cat) &&
    (!q || a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q)));

  if (!items.length) { listEl.innerHTML = `<div class="empty">No announcements found.</div>`; return; }

  listEl.innerHTML = items.map(a => `
    <article class="card ${a.pinned ? "pinned" : ""}">
      <h3>${a.pinned ? "📌 " : ""}${escapeHtml(a.title)}</h3>
      <div class="meta">
        <span class="badge ${escapeHtml(a.category)}">${escapeHtml(a.category)}</span>
        <span>By ${escapeHtml(a.authorName)}</span>
        <span>${formatDate(a.createdAt)}</span>
      </div>
      <p>${escapeHtml(a.content)}</p>
      <div class="card-actions admin-only">
        <button class="btn" data-edit="${a.id}">Edit</button>
        <button class="btn btn-danger" data-delete="${a.id}">Delete</button>
      </div>
    </article>`).join("");
}

function openForm(a = null) {
  form.reset();
  document.getElementById("formTitle").textContent = a ? "Edit announcement" : "New announcement";
  if (a) {
    F.id.value = a.id;
    F.title.value = a.title;
    F.content.value = a.content;
    F.category.value = a.category;
    F.pinned.checked = a.pinned;
  }
  dialog.showModal();
}

form.addEventListener("submit", async e => {
  e.preventDefault();
  const data = {
    title: F.title.value.trim(),
    content: F.content.value.trim(),
    category: F.category.value,
    pinned: F.pinned.checked
  };
  if (F.id.value) data.id = Number(F.id.value);
  try {
    await Store.saveAnnouncement(data);
    dialog.close();
    toast(data.id ? "Announcement updated" : "Announcement published");
    render();
  } catch (err) { toast(err.message, "error"); }
});

listEl.addEventListener("click", async e => {
  const editId = Number(e.target.dataset.edit);
  const delId = Number(e.target.dataset.delete);
  if (editId) openForm((await Store.listAnnouncements()).find(a => a.id === editId));
  if (delId && confirm("Delete this announcement?")) {
    try { await Store.deleteAnnouncement(delId); toast("Announcement deleted"); render(); }
    catch (err) { toast(err.message, "error"); }
  }
});

document.getElementById("newBtn").addEventListener("click", () => openForm());
document.getElementById("cancelBtn").addEventListener("click", () => dialog.close());
search.addEventListener("input", render);
filterCategory.addEventListener("change", render);

function render() {
  return renderList().catch(err => { listEl.innerHTML = `<div class="empty">${escapeHtml(err.message)}</div>`; });
}

initRoleSwitcher(render);
render();
