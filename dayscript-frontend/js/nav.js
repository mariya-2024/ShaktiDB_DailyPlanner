// ============================================
// DayScript — Sidebar nav
// Injects the sidebar into any page with a
// <div id="sidebar-mount"></div>, highlighting
// the current page.
// ============================================
function renderSidebar(activePage) {
  const mount = document.getElementById("sidebar-mount");
  if (!mount) return;

  const user = Auth.getUser();
  const initials = user && user.name
    ? user.name.trim().split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase()
    : "?";

  const links = [
    { key: "planner", href: "planner.html", icon: "\u270E", label: "Planner Setup" },
    { key: "viewday", href: "viewday.html", icon: "\u25C6", label: "View My Day" },
    { key: "todo", href: "todo.html", icon: "\u2713", label: "Todo List" },
    { key: "reflection", href: "reflection.html", icon: "\u270D", label: "Reflection" }
  ];

  mount.innerHTML = `
    <aside class="sidebar">
      <div>
        <p class="sidebar-brand">DayScript<span class="dot">.</span></p>
        <p class="sidebar-tagline">a quiet page for your day</p>
      </div>
      <nav class="sidebar-nav">
        ${links.map(l => `
          <a class="sidebar-link ${l.key === activePage ? "active" : ""}" href="${l.href}">
            <span class="icon">${l.icon}</span>${l.label}
          </a>
        `).join("")}
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-user">
          <strong>${user ? escapeHtml(user.name) : "Guest"}</strong>
          ${user ? escapeHtml(user.email) : ""}
        </div>
        <button class="logout-btn" id="logout-btn">Log out</button>
      </div>
    </aside>
  `;

  document.getElementById("logout-btn").addEventListener("click", () => Auth.logout());
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}