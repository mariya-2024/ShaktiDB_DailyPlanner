// ============================================
// DayScript — Top nav bar
// Injects the nav into any page with a
// <div id="sidebar-mount"></div>, highlighting
// the current page. (id kept as-is so no other
// files need to change.)
// ============================================
function renderSidebar(activePage) {
  const mount = document.getElementById("sidebar-mount");
  if (!mount) return;

  const user = Auth.getUser();

  const links = [
    { key: "planner", href: "planner.html", icon: "\u270E", label: "Planner Setup" },
    { key: "viewday", href: "viewday.html", icon: "\u25C6", label: "View My Day" },
    { key: "todo", href: "todo.html", icon: "\u2713", label: "Todo List" },
    { key: "reflection", href: "reflection.html", icon: "\u270D", label: "Reflection" }
  ];

  mount.innerHTML = `
    <header class="topbar">
      <span class="topbar-brand">DayScript<span class="dot">.</span></span>
      <nav class="topbar-nav">
        ${links.map(l => `
          <a class="topbar-link ${l.key === activePage ? "active" : ""}" href="${l.href}">
            <span class="icon">${l.icon}</span>${l.label}
          </a>
        `).join("")}
      </nav>
      <div class="topbar-right">
        <span class="topbar-user">${user ? escapeHtml(user.name) : "Guest"}</span>
        <button class="logout-btn" id="logout-btn">Log out</button>
      </div>
    </header>
  `;

  document.getElementById("logout-btn").addEventListener("click", () => Auth.logout());
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}