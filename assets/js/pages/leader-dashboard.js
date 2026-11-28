let doughnutChartInstance = null,
  workloadChartInstance = null;
function renderDashboardStats() {
  const e = FDState.getProjects()[0],
    t = FDState.getProjects(),
    n = FDState.getTasks((e) => ((FDState.getProjects()[0] && FDState.getProjects()[0].id) || 1) === e.projectId),
    a = n.filter((e) => "done" !== e.status),
    s = n.filter((e) => "in-progress" === e.status),
    d = n.filter((e) => "todo" === e.status || "backlog" === e.status),
    r = n.filter(
      (e) => "done" !== e.status && e.dueDate && isOverdue(e.dueDate),
    ),
    o = FDState.getTeams()[0],
    i = o ? o.memberIds.length : 4;
  ((document.getElementById("stat-projects-count").textContent = t.length),
    (document.getElementById("stat-members-count").textContent = i),
    (document.getElementById("stat-open-tasks").textContent = a.length),
    (document.getElementById("stat-tasks-breakdown").textContent =
      `${s.length} in progress · ${d.length} to do`),
    (document.getElementById("stat-overdue-tasks").textContent = r.length));
  const l = document.getElementById("stat-overdue-text");
  0 === r.length
    ? ((l.className = "fd-stat-trend up"),
      (l.innerHTML =
        '<i class="bi bi-check-circle"></i><span>All on schedule</span>'))
    : ((l.className = "fd-stat-trend down"),
      (l.innerHTML = `<i class="bi bi-clock-history"></i><span>${r.length} task past due</span>`));
  const c = e ? e.progress : 68;
  ((document.getElementById("stat-completion-pct").textContent = c + "%"),
    (document.getElementById("doughnut-center-pct").textContent = c + "%"));
}
function renderUpcomingDeadlines() {
  const e = document.getElementById("upcoming-deadlines-container");
  if (!e) return;
  const t = FDState.getTasks(
    (e) => ((FDState.getProjects()[0] && FDState.getProjects()[0].id) || 1) === e.projectId && "done" !== e.status,
  );
  t.sort(
    (e, t) => new Date(e.dueDate || "2099") - new Date(t.dueDate || "2099"),
  );
  const n = t.slice(0, 5);
  0 !== n.length
    ? (e.innerHTML = n
        .map((e) => {
          const t = isOverdue(e.dueDate),
            n = daysUntil(e.dueDate),
            a = FDState.getUser(e.assigneeId);
          let s = "";
          return (
            (s = t
              ? '<span class="fd-badge fd-badge-danger"><i class="bi bi-exclamation-circle"></i> Overdue</span>'
              : 0 === n
                ? '<span class="fd-badge fd-badge-warning">Due Today</span>'
                : n <= 3
                  ? `<span class="fd-badge fd-badge-warning">${n}d left</span>`
                  : `<span class="fd-badge fd-badge-muted no-dot">${formatDate(e.dueDate)}</span>`),
            `\n          <div class="d-flex align-items-center justify-content-between p-3 border-bottom" style="border-color:var(--fd-border-light)!important;transition:background 0.15s">\n            <div class="d-flex align-items-center gap-2 min-w-0" style="flex:1">\n              ${avatarHtml(e.assigneeId, "sm")}\n              <div class="min-w-0" style="flex:1">\n                <div class="fw-semibold text-truncate" style="font-size:0.8125rem;color:var(--fd-text-primary)">${e.title}</div>\n                <div style="font-size:0.72rem;color:var(--fd-text-tertiary)">\n                  ${a ? a.name : "Unassigned"} · ${priorityBadge(e.priority)}\n                </div>\n              </div>\n            </div>\n            <div class="ms-2 text-end flex-shrink-0">\n              ${s}\n            </div>\n          </div>\n        `
          );
        })
        .join(""))
    : (e.innerHTML =
        '\n          <div class="p-4 text-center text-muted" style="font-size:0.875rem">\n            <i class="bi bi-check-circle text-success" style="font-size:1.5rem"></i>\n            <p class="mt-2 mb-0">No open tasks due in the next 14 days!</p>\n          </div>');
}
function renderTeamMembers() {
  const e = document.getElementById("team-members-grid");
  if (!e) return;
  const t = FDState.getTasks((e) => ((FDState.getProjects()[0] && FDState.getProjects()[0].id) || 1) === e.projectId);
  e.innerHTML = ["u2", "u5", "u6", "u7"]
    .map((e) => {
      const n = FDState.getUser(e);
      if (!n) return "";
      const a = t.filter((t) => t.assigneeId === e),
        s = a.filter((e) => "done" === e.status).length,
        d = a.length,
        r = d > 0 ? Math.round((s / d) * 100) : 0,
        o = "u2" === e;
      return `\n          <div class="col-sm-6 col-lg-3">\n            <div style="background:var(--fd-bg-primary);border:1px solid var(--fd-border);border-radius:var(--fd-radius);padding:1rem;height:100%;display:flex;flex-direction:column;justify-content:between">\n              <div class="d-flex align-items-center gap-2 mb-2">\n                ${avatarHtml(e, "md")}\n                <div class="min-w-0" style="flex:1">\n                  <div class="fw-bold text-truncate" style="font-size:0.875rem;color:var(--fd-text-primary)">${n.name}</div>\n                  <div style="font-size:0.72rem;color:var(--fd-text-tertiary)">\n                    ${o ? '<span class="fd-badge fd-badge-primary no-dot">Team Leader</span>' : '<span class="fd-badge fd-badge-muted no-dot">Member</span>'}\n                  </div>\n                </div>\n              </div>\n              <div class="mt-2 pt-2 border-top" style="border-color:var(--fd-border)!important">\n                <div class="d-flex justify-content-between mb-1" style="font-size:0.75rem">\n                  <span style="color:var(--fd-text-secondary)">Task Progress</span>\n                  <span class="fw-semibold" style="color:var(--fd-text-primary)">${s}/${d} (${r}%)</span>\n                </div>\n                <div class="fd-progress fd-progress-sm">\n                  <div class="fd-progress-bar" style="width:${r}%;background:${r >= 80 ? "var(--fd-grad-success)" : "var(--fd-grad-primary)"}"></div>\n                </div>\n              </div>\n            </div>\n          </div>\n        `;
    })
    .join("");
}
function renderRecentActivity() {
  const e = document.getElementById("dashboard-activity-list");
  if (!e) return;
  const t = FDState.getActivityLog().slice(0, 8);
  ((document.getElementById("activity-count-badge").textContent =
    `${t.length} events`),
    (e.innerHTML = t
      .map((e) => {
        const t = FDState.userName(e.userId),
          n = FDState.relativeTime(e.timestamp);
        return `\n          <div class="fd-activity-item">\n            <div class="fd-activity-icon" style="background:var(--fd-accent-light);color:var(--fd-accent)">\n              <i class="bi ${e.icon || "bi-activity"}"></i>\n            </div>\n            <div class="fd-activity-content">\n              <div class="fd-activity-text">\n                <strong>${t}</strong> ${formatActivityText(e)}\n              </div>\n              <div class="fd-activity-time"><i class="bi bi-clock"></i> ${n}</div>\n            </div>\n          </div>\n        `;
      })
      .join("")));
}
function formatActivityText(e) {
  const t = e.entityTitle
    ? `<strong>"${truncate(e.entityTitle, 45)}"</strong>`
    : "";
  switch (e.action) {
    case "submitted_proposal":
      return `submitted a project proposal: ${t}`;
    case "approved_project":
      return `approved project proposal ${t}`;
    case "created_task":
      return `created task ${t}`;
    case "submitted_deliverable":
      return `uploaded deliverable ${t}`;
    case "completed_task":
      return `marked task ${t} as completed`;
    case "moved_task":
      return `updated board status for ${t}`;
    case "invited_member":
      return `invited ${t} to join the team`;
    case "milestone_completed":
      return `reached milestone: ${t}`;
    case "accepted_deliverable":
      return `accepted deliverable ${t}`;
    case "requested_revision":
      return `requested revision for ${t}`;
    default:
      return `${e.action.replace("_", " ")} ${t}`;
  }
}
function initCharts() {
  const e = document.getElementById("chart-project-progress")?.getContext("2d");
  e &&
    (doughnutChartInstance && doughnutChartInstance.destroy(),
    (doughnutChartInstance = new Chart(e, {
      type: "doughnut",
      data: {
        labels: ["Completed", "Remaining"],
        datasets: [
          {
            data: [68, 32],
            backgroundColor: ["#6366f1", "rgba(99, 102, 241, 0.12)"],
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: !0,
        maintainAspectRatio: !1,
        cutout: "76%",
        plugins: {
          legend: { display: !1 },
          tooltip: {
            callbacks: {
              label: function (e) {
                return e.label + ": " + e.parsed + "%";
              },
            },
          },
        },
      },
    })));
  const t = document.getElementById("chart-workload")?.getContext("2d");
  t &&
    (workloadChartInstance && workloadChartInstance.destroy(),
    (workloadChartInstance = new Chart(t, {
      type: "bar",
      data: {
        labels: [
          "Alex Rivera",
          "Casey Thompson",
          "Riley Patel",
          "Taylor Brooks",
        ],
        datasets: [
          {
            label: "Completed Tasks",
            data: [1, 1, 0, 0],
            backgroundColor: "#10b981",
            borderRadius: 4,
          },
          {
            label: "Active / Pending",
            data: [1, 1, 1, 2],
            backgroundColor: "#6366f1",
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: !0,
        maintainAspectRatio: !1,
        scales: {
          x: {
            grid: { display: !1 },
            ticks: { font: { family: "Inter", size: 11 } },
          },
          y: { beginAtZero: !0, suggestedMax: 3, ticks: { stepSize: 1 } },
        },
        plugins: {
          legend: {
            position: "bottom",
            labels: { boxWidth: 12, font: { family: "Inter", size: 11 } },
          },
        },
      },
    })));
}
function handleCreateTask(e) {
  e.preventDefault();
  const t = document.getElementById("task-title").value.trim(),
    n = document.getElementById("task-desc").value.trim(),
    a = document.getElementById("task-project").value,
    s = document.getElementById("task-assignee").value,
    d = document.getElementById("task-priority").value,
    r = document.getElementById("task-column").value,
    o = document.getElementById("task-due-date").value,
    i = document.getElementById("task-labels").value;
  if (!t)
    return void FDToast.error(
      "Title Required",
      "Please provide a title for the task.",
    );
  const l = i
      ? i
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean)
      : ["feature"],
    c = FDState.addTask({
      projectId: a,
      title: t,
      description: n,
      status:
        {
          backlog: "backlog",
          todo: "todo",
          progress: "in-progress",
          review: "review",
          done: "done",
        }[r] || "todo",
      priority: d,
      assigneeId: s,
      createdBy: "u2",
      dueDate: o,
      completedAt: "done" === r ? new Date().toISOString() : null,
      labels: l,
      column: r,
    });
  (FDState.addActivityLog(
    "u2",
    "created_task",
    "task",
    c.id,
    t,
    "bi-plus-circle",
    "primary",
  ),
    FDToast.success("Task Created", `"${t}" has been assigned successfully.`),
    FDModal.close("modal-create-task"),
    document.getElementById("form-create-task").reset(),
    renderDashboardStats(),
    renderUpcomingDeadlines(),
    renderTeamMembers(),
    renderRecentActivity());
}
document.addEventListener("DOMContentLoaded", () => {
  
  const e = new Date(),
    t = document.getElementById("current-date-text");
  (t &&
    (t.textContent = e.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    })),
    renderDashboardStats(),
    renderUpcomingDeadlines(),
    renderTeamMembers(),
    renderRecentActivity(),
    initCharts());
});
