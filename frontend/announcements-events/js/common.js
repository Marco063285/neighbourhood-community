// Shared helpers for both pages.
function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function toast(message, type = "ok") {
  const el = document.createElement("div");
  el.className = `toast toast-${type}`;
  el.textContent = message;
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

// The shared menu (frontend/js/nav.js) shows the user and the role switcher.
// Here we only show or hide the admin buttons for the current role.
function initRoleSwitcher() {
  document.body.classList.toggle("can-manage", Store.canManage());
}
