/*
 * Shared menu for every page of the Neighbourhood Community app.
 *
 * HOW TO USE: put this line right after <body> in your page
 * (adjust the path to reach frontend/js/nav.js):
 *     <script src="../js/nav.js"></script>     (page inside a module folder)
 *     <script src="js/nav.js"></script>        (frontend/index.html)
 *
 * WHEN YOUR MODULE IS READY: set `ready: true` for it in PAGES below.
 * The logged-in user is read from localStorage "nc_current_user".
 */
(function () {
  // Base URL of the frontend folder, worked out from where this script lives.
  const script = document.currentScript;
  const base = new URL("../", script.src);

  // Pages of the app. Members 1 and 3: create your page with the file name
  // shown here, then change ready to true.
  const PAGES = [
    { label: "Home",          path: "index.html",                              ready: true },
    { label: "Announcements", path: "announcements-events/announcements.html", ready: true },
    { label: "Events",        path: "announcements-events/events.html",        ready: true },
    { label: "Complaints",    path: "complaints/complaints.html",              ready: false },
    { label: "Dashboard",     path: "dashboard/index.html",                    ready: true, adminOnly: true }
  ];
  const LOGIN = { label: "Login", path: "auth/login.html", ready: true };

  // Backend API (see backend/README.md)
  const API = location.port === "3000" ? "/api" : "http://localhost:3000/api";

  // Logged-in user { id, name, role, token }, saved by the login page.
  const USER_KEY = "nc_current_user";
  const GUEST = { id: null, name: "Guest", role: "Guest" };
  // Demo accounts from database/seed.sql (password: Password123), for quick testing.
  const DEMO = {
    "Admin":            "admin@community.cm",
    "Community Leader": "leader@community.cm",
    "Resident":         "resident@community.cm"
  };
  let user;
  try { user = JSON.parse(localStorage.getItem(USER_KEY)) || GUEST; }
  catch { user = GUEST; }
  const loggedIn = !!user.token;
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const canManage = user.role === "Admin" || user.role === "Community Leader";

  const current = location.href.split(/[?#]/)[0];
  const link = p => {
    const url = new URL(p.path, base).href;
    if (!p.ready) return `<span class="nc-link nc-soon" title="Coming soon">${p.label}</span>`;
    const active = current === url ? " nc-active" : "";
    return `<a class="nc-link${active}" href="${url}">${p.label}</a>`;
  };

  const css = `
    .nc-header{background:#1f7a4d;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;position:sticky;top:0;z-index:100;box-shadow:0 2px 6px rgba(0,0,0,.12)}
    .nc-bar{max-width:1240px;margin:0 auto;padding:10px 20px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}
    .nc-brand{font-weight:700;font-size:1.05rem;color:#fff;text-decoration:none;margin-right:10px;white-space:nowrap}
    .nc-link{color:#e6f2ec;text-decoration:none;padding:6px 9px;border-radius:6px;font-size:.92rem;white-space:nowrap}
    a.nc-link:hover,.nc-active{background:rgba(255,255,255,.18);color:#fff}
    .nc-soon{opacity:.5;cursor:default}
    .nc-soon::after{content:" (soon)";font-size:.72em}
    .nc-user{margin-left:auto;display:flex;align-items:center;gap:8px;font-size:.88rem}
    .nc-user small{opacity:.8}
    .nc-user select{max-width:150px;padding:4px 6px;border-radius:6px;border:none;font:inherit;color:#1d2420}
  `;

  const options = `<option value="">${loggedIn ? "Switch demo role" : "Demo login"}</option>` +
    Object.keys(DEMO).map(r => `<option value="${r}">${r}</option>`).join("");

  const html = `
    <style>${css}</style>
    <header class="nc-header">
      <nav class="nc-bar">
        <a class="nc-brand" href="${new URL("index.html", base).href}">🏘️ Neighbourhood Community</a>
        ${PAGES.filter(p => !p.adminOnly || canManage).map(link).join("")}
        <div class="nc-user">
          <span id="currentUser">${esc(user.name)}${loggedIn ? ` <small>(${esc(user.role)})</small>` : ""}</span>
          <!-- Quick demo login with the seed accounts (for testing and the presentation) -->
          <select id="roleSwitcher" title="Log in as a demo account">${options}</select>
          ${loggedIn ? `<a class="nc-link" href="#" id="ncLogout">Logout</a>` : link(LOGIN)}
        </div>
      </nav>
    </header>`;

  script.insertAdjacentHTML("beforebegin", html);

  document.getElementById("roleSwitcher").addEventListener("change", async e => {
    const email = DEMO[e.target.value];
    if (!email) return;
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "Password123" })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      localStorage.setItem(USER_KEY, JSON.stringify(data));
      location.reload();
    } catch (err) {
      alert(err.message || "Cannot reach the server. Start the backend (npm start).");
      e.target.value = "";
    }
  });

  document.getElementById("ncLogout")?.addEventListener("click", e => {
    e.preventDefault();
    try { localStorage.removeItem(USER_KEY); } catch {}
    location.href = new URL("index.html", base).href;
  });
})();
