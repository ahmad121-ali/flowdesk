
let statusChartInstance = null,
  submissionsChartInstance = null;
function renderDashboardStats() {
  const e = FDState.getStats(),
    t = FDState.getUsers(),
    n = FDState.getProjects(),
    a = n.filter(
      (e) => "approved" === e.status || "in-progress" === e.status,
    ).length,
    s = n.filter((e) => "pending" === e.proposalStatus).length,
    r = n.filter((e) => "approved" === e.proposalStatus).length,
    d = n.filter((e) => "rejected" === e.proposalStatus).length;
  ((document.getElementById("stat-total-users").textContent = t.length),
    (document.getElementById("stat-active-projects").textContent = a),
    (document.getElementById("stat-pending-proposals").textContent = s),
    (document.getElementById("top-pending-badge").textContent = s),
    (document.getElementById("stat-approved-projects").textContent = r),
    (document.getElementById("stat-rejected-proposals").textContent = d),
    (document.getElementById("stat-overdue-tasks").textContent =
      e.overdueTasks),
    (document.getElementById("legend-approved").textContent = r),
    (document.getElementById("legend-pending").textContent = s),
    (document.getElementById("legend-revision").textContent = n.filter(
      (e) => "revision" === e.proposalStatus,
    ).length),
    (document.getElementById("legend-rejected").textContent = d),
    (document.getElementById("total-projects-badge").textContent =
      `${n.length} Total`));
}
function renderCharts() {
  const e = FDState.getProjects(),
    t = e.filter((e) => "approved" === e.proposalStatus).length,
    n = e.filter((e) => "pending" === e.proposalStatus).length,
    a = e.filter((e) => "revision" === e.proposalStatus).length,
    s = e.filter((e) => "rejected" === e.proposalStatus).length,
    r = document.getElementById("chart-project-status");
  r &&
    (statusChartInstance && statusChartInstance.destroy(),
    (statusChartInstance = new Chart(r, {
      type: "doughnut",
      data: {
        labels: ["Approved", "Pending", "Revision", "Rejected"],
        datasets: [
          {
            data: [t, n, a, s],
            backgroundColor: ["#10b981", "#f59e0b", "#8b5cf6", "#ef4444"],
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        ],
      },
      options: {
        responsive: !0,
        maintainAspectRatio: !1,
        plugins: {
          legend: { display: !1 },
          tooltip: {
            callbacks: { label: (e) => ` ${e.label}: ${e.raw} project(s)` },
          },
        },
        cutout: "72%",
      },
    })));
  const d = document.getElementById("chart-weekly-submissions");
  d &&
    (submissionsChartInstance && submissionsChartInstance.destroy(),
    (submissionsChartInstance = new Chart(d, {
      type: "bar",
      data: {
        labels: ["Wk 38", "Wk 39", "Wk 40", "Wk 41", "Wk 42", "Wk 43"],
        datasets: [
          {
            label: "Proposals Submitted",
            data: [1, 2, 0, 3, 1, 2],
            backgroundColor: "#6366f1",
            borderRadius: 4,
          },
          {
            label: "Deliverables Reviewed",
            data: [0, 1, 2, 2, 3, 2],
            backgroundColor: "#06b6d4",
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: !0,
        maintainAspectRatio: !1,
        plugins: {
          legend: {
            position: "top",
            labels: { boxWidth: 12, font: { size: 11, family: "Inter" } },
          },
        },
        scales: {
          x: { grid: { display: !1 } },
          y: { beginAtZero: !0, ticks: { stepSize: 1 } },
        },
      },
    })));
}
function renderPendingQueue() {
  const e = document.getElementById("pending-queue-list");
  if (!e) return;
  const t = FDState.getProjects((e) => "pending" === e.proposalStatus);
  0 !== t.length
    ? (e.innerHTML = t
        .map((e) => {
          const t = FDState.getUser(e.leaderId),
            n = FDState.getTeam(e.teamId);
          return `\n          <div class="p-3 mb-2 rounded border" style="background:var(--fd-bg-primary);transition:transform 0.2s">\n            <div class="d-flex align-items-start justify-content-between gap-2 mb-2">\n              <span class="fd-badge fd-badge-warning">Queue #${e.queuePosition || 1}</span>\n              <span class="text-muted" style="font-size:0.75rem">${formatDate(e.submittedAt)}</span>\n            </div>\n            <div style="font-weight:700;font-size:0.9rem;margin-bottom:0.25rem;color:var(--fd-text-primary)">${e.title}</div>\n            <div class="d-flex align-items-center gap-2 mb-3" style="font-size:0.8rem;color:var(--fd-text-secondary)">\n              ${avatarHtml(e.leaderId, "xs")}\n              <span>${t?.name || "Unknown"} (${n?.name || "Team"})</span>\n            </div>\n            <div class="d-flex align-items-center justify-content-between pt-2 border-top">\n              <span class="fd-badge fd-badge-info">${e.category}</span>\n              <a href="../admin/approvals.html" class="btn-fd-primary btn-sm py-1 px-3">\n                <i class="bi bi-pencil-square"></i> Review\n              </a>\n            </div>\n          </div>\n        `;
        })
        .join(""))
    : (e.innerHTML =
        '\n          <div class="fd-empty py-4">\n            <i class="bi bi-check-circle-fill text-success" style="font-size:2rem"></i>\n            <div class="fd-empty-title">Queue is Clean</div>\n            <div class="fd-empty-desc">No proposals waiting for teacher review.</div>\n          </div>');
}
function renderRecentActivity() {
  const e = document.getElementById("recent-activity-list");
  if (!e) return;
  const t = FDState.getActivityLog().slice(0, 5);
  0 !== t.length
    ? (e.innerHTML = t
        .map((e) => {
          const t = FDState.getUser(e.userId),
            n = e.icon || "bi-activity",
            a = e.color || "primary";
          return `\n          <div class="fd-activity-item py-2">\n            <div class="fd-activity-icon" style="background:var(--fd-${a}-light, rgba(99,102,241,0.12)); color:var(--fd-${a}, var(--fd-accent)); font-size:0.8rem">\n              <i class="bi ${n}"></i>\n            </div>\n            <div class="fd-activity-content">\n              <div class="fd-activity-text">\n                <strong>${t?.name || "User"}</strong> ${e.action?.replace(/_/g, " ")}\n                ${e.entityTitle ? `<span class="text-accent">"${truncate(e.entityTitle, 32)}"</span>` : ""}\n              </div>\n              <div class="fd-activity-time">${FDState.relativeTime(e.timestamp)}</div>\n            </div>\n          </div>\n        `;
        })
        .join(""))
    : (e.innerHTML =
        '<div class="text-muted text-center py-3">No recent activities</div>');
}
function renderTeamsTable() {
  const e = document.getElementById("teams-table-body");
  if (!e) return;
  const t = FDState.getTeams();
  e.innerHTML = t
    .map((e) => {
      const t = FDState.getUser(e.leaderId),
        n = FDState.getProject(e.activeProjectId),
        a = n ? n.progress : 0,
        s = e.memberIds.map((e) => avatarHtml(e, "xs")).join(""),
        r = "active" === e.status ? "success" : "muted";
      return `\n          <tr>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                <div class="fd-avatar fd-avatar-sm" style="background:var(--fd-grad-primary)">\n                  ${e.name.slice(0, 2).toUpperCase()}\n                </div>\n                <div>\n                  <div style="font-weight:600;color:var(--fd-text-primary)">${e.name}</div>\n                  <div class="text-muted" style="font-size:0.75rem">Code: <code>${e.inviteCode}</code></div>\n                </div>\n              </div>\n            </td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.leaderId, "sm")}\n                <span style="font-size:0.85rem">${t?.name || "Unassigned"}</span>\n              </div>\n            </td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                <div class="fd-avatar-group">\n                  ${s || '<span class="text-muted" style="font-size:0.75rem">No members</span>'}\n                </div>\n                <span class="fd-badge fd-badge-muted">${e.memberIds.length}/${e.capacity}</span>\n              </div>\n            </td>\n            <td>\n              <div style="font-weight:500;font-size:0.875rem">\n                ${n ? n.title : '<span class="text-muted">None assigned</span>'}\n              </div>\n              <div class="text-muted" style="font-size:0.75rem">${n?.category || "—"}</div>\n            </td>\n            <td style="min-width:140px">\n              <div class="d-flex align-items-center justify-content-between mb-1" style="font-size:0.75rem">\n                <span>Progress</span>\n                <span style="font-weight:600">${a}%</span>\n              </div>\n              <div class="fd-progress">\n                <div class="fd-progress-bar" style="width:${a}%"></div>\n              </div>\n            </td>\n            <td>\n              <span class="fd-badge fd-badge-${r}">${e.status}</span>\n            </td>\n            <td class="text-end">\n              <a href="../admin/teams.html" class="btn-fd-icon" title="View Team Details">\n                <i class="bi bi-chevron-right"></i>\n              </a>\n            </td>\n          </tr>\n        `;
    })
    .join("");
}
function populateLeaderSelect() {
  const e = document.getElementById("new-proj-leader");
  if (!e) return;
  const t = FDState.getUsers((e) => "leader" === e.role);
  e.innerHTML = t
    .map((e) => `<option value="${e.id}">${e.name} (${e.department})</option>`)
    .join("");
}
function handleQuickCreateProject(e) {
  e.preventDefault();
  const t = document.getElementById("new-proj-title").value.trim(),
    n = document.getElementById("new-proj-category").value,
    a = document.getElementById("new-proj-leader").value,
    s = document.getElementById("new-proj-desc").value.trim(),
    r = document.getElementById("new-proj-tech").value,
    d = document.getElementById("new-proj-due").value;
  if (!t || !s)
    return void FDToast.error(
      "Validation Error",
      "Title and Description are required.",
    );
  const i = FDState.getUser(a),
    o = i?.teamId || ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1),
    l = r
      ? r
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean)
      : ["JavaScript", "HTML"],
    c = {
      id: "p" + Date.now(),
      title: t,
      description: s,
      category: n,
      status: "approved",
      proposalStatus: "approved",
      leaderId: a,
      teamId: o,
      teacherId: FDState.getCurrentUser().id,
      technologies: l,
      objectives: [
        "Complete development deliverables",
        "Submit code repository for review",
      ],
      startDate: new Date().toISOString().split("T")[0],
      dueDate: d || "2025-02-28",
      progress: 0,
      approvedAt: new Date().toISOString(),
      teacherFeedback:
        "Created and pre-approved by Course Instructor Dr. Mitchell.",
      deliverables: [],
      milestones: [
        { title: "Project Kickoff", dueDate: "2024-11-15", done: !1 },
        { title: "Alpha Release", dueDate: "2024-12-15", done: !1 },
        { title: "Final Submission", dueDate: d || "2025-02-28", done: !1 },
      ],
    };
  (FDState.addProject(c),
    FDState.addActivityLog(
      FDState.getCurrentUser().id,
      "created_project",
      "project",
      c.id,
      c.title,
      "bi-folder-plus",
      "success",
    ),
    FDModal.close("modal-create-project"),
    FDToast.success("Project Created", `"${t}" has been successfully created.`),
    e.target.reset(),
    renderDashboardStats(),
    renderCharts(),
    renderTeamsTable(),
    renderRecentActivity());
}
function exportOverviewCSV() {
  const e = FDState.getProjects().map((e) => [
    e.id,
    e.title,
    e.category,
    e.proposalStatus,
    e.progress || 0,
    FDState.userName(e.leaderId),
    e.dueDate || "N/A",
  ]);
  exportToCSV(
    [
      "Project ID",
      "Title",
      "Category",
      "Proposal Status",
      "Progress (%)",
      "Leader",
      "Due Date",
    ],
    e,
    "flowdesk-projects-overview.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (renderDashboardStats(),
    renderCharts(),
    renderPendingQueue(),
    renderRecentActivity(),
    renderTeamsTable(),
    populateLeaderSelect());
});
