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

// Role switcher in the header: lets you test Admin vs Resident views
// until Member 1's login is integrated.
function initRoleSwitcher(onChange) {
  const select = document.getElementById("roleSwitcher");
  const label = document.getElementById("currentUser");
  const refresh = () => {
    const u = Store.currentUser();
    select.value = u.role;
    label.textContent = u.name;
    document.body.classList.toggle("can-manage", Store.canManage());
  };
  select.addEventListener("change", () => { Store.setRole(select.value); refresh(); onChange(); });
  refresh();
}
