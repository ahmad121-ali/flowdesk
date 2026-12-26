const FD_NAV = {
    common: [
      {
        href: "../shared/notifications.html",
        icon: "bi-bell",
        label: "Notifications",
        badge: !0,
      },
      {
        href: "../shared/messages.html",
        icon: "bi-chat-dots",
        label: "Messages",
        badge: !1,
      },
      {
        href: "../shared/activity-feed.html",
        icon: "bi-activity",
        label: "Activity Feed",
        badge: !1,
      },
      {
        href: "../shared/settings.html",
        icon: "bi-gear",
        label: "Settings",
        badge: !1,
      },
      {
        href: "../shared/help.html",
        icon: "bi-question-circle",
        label: "Help & Support",
        badge: !1,
      },
    ],
    teacher: [
      {
        label: "Overview",
        items: [
          {
            href: "../admin/dashboard.html",
            icon: "bi-grid-1x2",
            label: "Dashboard",
          },
          {
            href: "../admin/approvals.html",
            icon: "bi-clipboard-check",
            label: "Approval Center",
            badge: !0,
            badgeKey: "pending",
          },
        ],
      },
      {
        label: "Management",
        items: [
          {
            href: "../admin/projects.html",
            icon: "bi-folder2-open",
            label: "All Projects",
          },
          { href: "../admin/users.html", icon: "bi-people", label: "Users" },
          {
            href: "../admin/teams.html",
            icon: "bi-diagram-3",
            label: "Teams & Groups",
          },
          {
            href: "../shared/reviews.html",
            icon: "bi-eye",
            label: "Deliverable Reviews",
          },
        ],
      },
      {
        label: "Reporting",
        items: [
          {
            href: "../admin/analytics.html",
            icon: "bi-bar-chart-line",
            label: "Analytics",
          },
          {
            href: "../admin/audit-logs.html",
            icon: "bi-shield-check",
            label: "Audit Logs",
          },
          {
            href: "../shared/reports.html",
            icon: "bi-file-earmark-bar-graph",
            label: "Reports",
          },
        ],
      },
    ],
    leader: [
      {
        label: "Overview",
        items: [
          {
            href: "../leader/dashboard.html",
            icon: "bi-grid-1x2",
            label: "Dashboard",
          },
          {
            href: "../leader/project-proposals.html",
            icon: "bi-send",
            label: "Project Proposals",
          },
          {
            href: "../shared/project-details.html",
            icon: "bi-folder2-open",
            label: "My Project",
          },
        ],
      },
      {
        label: "Team",
        items: [
          { href: "../leader/team.html", icon: "bi-people", label: "My Team" },
          {
            href: "../leader/tasks.html",
            icon: "bi-check2-square",
            label: "Tasks",
          },
          {
            href: "../shared/kanban.html",
            icon: "bi-kanban",
            label: "Kanban Board",
          },
          {
            href: "../shared/calendar.html",
            icon: "bi-calendar3",
            label: "Calendar",
          },
          {
            href: "../shared/team-space.html",
            icon: "bi-chat-square-dots",
            label: "Team Space",
          },
        ],
      },
      {
        label: "Work",
        items: [
          { href: "../shared/reviews.html", icon: "bi-eye", label: "Reviews" },
          {
            href: "../shared/contributions.html",
            icon: "bi-graph-up",
            label: "Contributions",
          },
          {
            href: "../shared/files.html",
            icon: "bi-folder2",
            label: "Files & Docs",
          },
          {
            href: "../shared/code-workspace.html",
            icon: "bi-code-slash",
            label: "Code Workspace",
          },
        ],
      },
    ],
    member: [
      {
        label: "My Work",
        items: [
          {
            href: "../member/dashboard.html",
            icon: "bi-grid-1x2",
            label: "Dashboard",
          },
          {
            href: "../shared/my-projects.html",
            icon: "bi-folder2-open",
            label: "My Projects",
          },
          {
            href: "../shared/my-tasks.html",
            icon: "bi-check2-square",
            label: "My Tasks",
            badge: !0,
          },
          {
            href: "../shared/my-progress.html",
            icon: "bi-graph-up-arrow",
            label: "My Progress",
          },
        ],
      },
      {
        label: "Collaboration",
        items: [
          {
            href: "../shared/project-details.html",
            icon: "bi-info-circle",
            label: "Project Overview",
          },
          {
            href: "../shared/kanban.html",
            icon: "bi-kanban",
            label: "Kanban Board",
          },
          {
            href: "../shared/team-space.html",
            icon: "bi-chat-square-dots",
            label: "Team Space",
          },
          {
            href: "../shared/files.html",
            icon: "bi-folder2",
            label: "Files & Docs",
          },
          {
            href: "../shared/code-workspace.html",
            icon: "bi-code-slash",
            label: "Code Workspace",
          },
        ],
      },
    ],
  },
  FD_BREADCRUMBS = {
    "dashboard.html": ["Home", "Teacher", "Dashboard"],
    "approvals.html": ["Home", "Teacher", "Approval Center"],
    "projects.html": ["Home", "Teacher", "Projects"],
    "users.html": ["Home", "Teacher", "Users"],
    "teams.html": ["Home", "Teacher", "Teams & Groups"],
    "analytics.html": ["Home", "Teacher", "Analytics"],
    "audit-logs.html": ["Home", "Teacher", "Audit Logs"],
    "project-proposals.html": ["Home", "Leader", "Project Proposals"],
    "tasks.html": ["Home", "Leader", "Tasks"],
    "team.html": ["Home", "Leader", "My Team"],
    "calendar.html": ["Home", "Calendar"],
    "reviews.html": ["Home", "Reviews"],
    "contributions.html": ["Home", "Contributions"],
    "my-projects.html": ["Home", "My Projects"],
    "my-tasks.html": ["Home", "My Tasks"],
    "my-progress.html": ["Home", "My Progress"],
    "project-details.html": ["Home", "Projects", "Overview"],
    "team-space.html": ["Home", "Team Space"],
    "kanban.html": ["Home", "Kanban Board"],
    "code-workspace.html": ["Home", "Code Workspace"],
    "files.html": ["Home", "Files & Documents"],
    "notifications.html": ["Home", "Notifications"],
    "messages.html": ["Home", "Messages"],
    "activity-feed.html": ["Home", "Activity Feed"],
    "reports.html": ["Home", "Reports"],
    "settings.html": ["Home", "Settings"],
    "help.html": ["Home", "Help & Support"],
  };
function renderSidebar() {
  const e = document.getElementById("fd-sidebar-nav");
  if (!e) return;
  const a = FDState.getCurrentRole(),
    t = FDState.getCurrentUser(),
    r = FD_NAV[a === "admin" ? "teacher" : a] || FD_NAV.member,
    s = window.location.pathname.split("/").pop() || "",
    l = FDState.getProjects((e) => "pending" === e.proposalStatus).length,
    i = FDState.getTasks(
      (e) => String(e.assigneeId) === String(t.id) && "done" !== e.status,
    ).length;
  let o = "";
  (r.forEach((e) => {
    ((o += `<div class="fd-sidebar-section">\n      <div class="fd-sidebar-section-label">${e.label}</div>`),
      e.items.forEach((e) => {
        const a = e.href.split("/").pop().split("?")[0],
          t = s === a;
        let r = "";
        if (e.badge) {
          const a = "pending" === e.badgeKey ? l : i;
          a > 0 &&
            (r = `<span class="fd-sidebar-item-badge">${a > 9 ? "9+" : a}</span>`);
        }
        o += `\n        <a href="${e.href}" class="fd-sidebar-item ${t ? "active" : ""}">\n          <i class="bi ${e.icon} fd-sidebar-item-icon"></i>\n          <span class="fd-sidebar-item-text">${e.label}</span>\n          ${r}\n        </a>`;
      }),
      (o += "</div>"));
  }),
    (o +=
      '<div class="fd-sidebar-section">\n    <div class="fd-sidebar-section-label">System</div>'),
    FD_NAV.common.forEach((e) => {
      const a = e.href.split("/").pop().split("?")[0],
        t = s === a,
        r = FDState.getUnreadCount();
      let l = "";
      (e.badge &&
        r > 0 &&
        (l = `<span class="fd-sidebar-item-badge">${r > 9 ? "9+" : r}</span>`),
        (o += `\n      <a href="${e.href}" class="fd-sidebar-item ${t ? "active" : ""}">\n        <i class="bi ${e.icon} fd-sidebar-item-icon"></i>\n        <span class="fd-sidebar-item-text">${e.label}</span>\n        ${l}\n      </a>`));
    }),
    (o += "</div>"),
    (e.innerHTML = o));
}
function renderBreadcrumb() {
  const e = document.getElementById("fd-breadcrumb");
  if (!e) return;
  const a = window.location.pathname.split("/").pop() || "";
  let t = FD_BREADCRUMBS[a] || ["Home"];
  if ("dashboard.html" === a) {
    const r = FDState.getCurrentRole();
    t = ["Home", "leader" === r ? "Leader" : "member" === r ? "Member" : "admin" === r ? "Super Admin" : "Teacher", "Dashboard"];
  }
  e.innerHTML = t
    .map(
      (e, a) =>
        `\n      ${a > 0 ? '<i class="bi bi-chevron-right fd-breadcrumb-sep"></i>' : ""}\n      <span class="fd-breadcrumb-item ${a === t.length - 1 ? "current" : ""}">${e}</span>\n    `,
    )
    .join("");
}
function renderTopbarUser() {
  const e = FDState.getCurrentUser();
  document.querySelectorAll(".fd-topbar-avatar").forEach((a) => {
    ((a.textContent = e.avatar), (a.style.background = e.avatarColor));
  });
}
function refreshNavigationChrome() {
  renderSidebar();
  renderBreadcrumb();
  renderTopbarUser();
}
document.addEventListener("DOMContentLoaded", refreshNavigationChrome);
document.addEventListener("fd:synced", refreshNavigationChrome);
