// Renders the admin sidebar. Call renderSidebar("pagename") after <body>
function renderSidebar(active) {
  requireAdmin();
  const navItems = [
    { page: "dashboard",  icon: "📊", label: "Dashboard"    },
    { page: "attendance", icon: "✅", label: "Mark Attendance" },
    { page: "register",   icon: "➕", label: "Add Student"   },
    { page: "students",   icon: "👥", label: "All Students"  },
    { page: "report",     icon: "📋", label: "Reports"       },
  ];

  const nav = navItems.map(n =>
    `<a href="${n.page}.html" class="nav-link ${active === n.page ? 'active' : ''}">
       <span class="icon">${n.icon}</span> ${n.label}
     </a>`
  ).join("");

  document.getElementById("sidebar-mount").innerHTML = `
    <aside class="sidebar">
      <div class="sidebar-logo">
        <div class="logo-icon">🎓</div>
        <h2>SAMS</h2>
        <p>GITAM University</p>
      </div>
      <nav>
        <div class="nav-label">Main Menu</div>
        ${nav}
      </nav>
      <div class="sidebar-footer">
        <div class="sidebar-user">
          <div class="user-avatar">A</div>
          <div class="user-info">
            <div class="name">Admin</div>
            <div class="role">Administrator</div>
          </div>
        </div>
        <button class="btn-logout" onclick="logout()">⏻ Logout</button>
      </div>
    </aside>`;
}
