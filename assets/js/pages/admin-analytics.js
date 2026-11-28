"teacher" !== FDState.getCurrentUser().role && FDState.switchUser("u1");
let chartDist = null,
  chartTimeline = null,
  chartDecisions = null,
  chartTeam = null;
function setTimeframe(e, t) {
  (document.querySelectorAll("[data-range]").forEach((e) => {
    (e.classList.remove("btn-primary", "active"),
      e.classList.add("btn-outline-secondary"));
  }),
    t.classList.remove("btn-outline-secondary"),
    t.classList.add("btn-primary", "active"),
    FDToast.info(
      "Timeframe Updated",
      `Analytics recalculated for ${t.textContent}.`,
    ),
    initAllCharts(e));
}
function renderStats() {
  const e = FDState.getStats(),
    t = FDState.getProjects(),
    n = t.length
      ? Math.round(t.reduce((e, t) => e + (t.progress || 0), 0) / t.length)
      : 0;
  ((document.getElementById("stat-comp-rate").textContent = `${n}%`),
    (document.getElementById("stat-tasks-done").textContent = e.doneTasks));
}
function initAllCharts(e = "semester") {
  const t = FDState.getProjects(),
    n = t.filter((e) => "approved" === e.proposalStatus).length,
    a = t.filter((e) => "pending" === e.proposalStatus).length,
    s = t.filter((e) => "revision" === e.proposalStatus).length,
    r = t.filter((e) => "rejected" === e.proposalStatus).length;
  ((document.getElementById("val-approved").textContent = n),
    (document.getElementById("val-pending").textContent = a),
    (document.getElementById("val-revision").textContent = s),
    (document.getElementById("val-rejected").textContent = r));
  const d = document.getElementById("chart-status-dist");
  d &&
    (chartDist && chartDist.destroy(),
    (chartDist = new Chart(d, {
      type: "doughnut",
      data: {
        labels: ["Approved", "Pending", "Revision", "Rejected"],
        datasets: [
          {
            data: [n, a, s, r],
            backgroundColor: ["#10b981", "#f59e0b", "#8b5cf6", "#ef4444"],
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        ],
      },
      options: {
        responsive: !0,
        maintainAspectRatio: !1,
        plugins: { legend: { display: !1 } },
        cutout: "70%",
      },
    })));
  const o = document.getElementById("chart-tasks-timeline");
  o &&
    (chartTimeline && chartTimeline.destroy(),
    (chartTimeline = new Chart(o, {
      type: "line",
      data: {
        labels:
          "7d" === e
            ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
            : ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6", "Wk 7", "Wk 8"],
        datasets: [
          {
            label: "Tasks Closed",
            data:
              "7d" === e
                ? [12, 14, 15, 17, 18, 20, 22]
                : [4, 8, 12, 19, 23, 28, 34, 42],
            borderColor: "#6366f1",
            backgroundColor: "rgba(99,102,241,0.12)",
            fill: !0,
            tension: 0.35,
            pointBackgroundColor: "#6366f1",
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: !0,
        maintainAspectRatio: !1,
        plugins: { legend: { display: !1 } },
        scales: { x: { grid: { display: !1 } }, y: { beginAtZero: !0 } },
      },
    })));
  const i = document.getElementById("chart-approval-decisions");
  i &&
    (chartDecisions && chartDecisions.destroy(),
    (chartDecisions = new Chart(i, {
      type: "bar",
      data: {
        labels: ["Jul", "Aug", "Sep", "Oct", "Nov"],
        datasets: [
          {
            label: "Approved",
            data: [1, 2, 4, 3, 2],
            backgroundColor: "#10b981",
            borderRadius: 4,
          },
          {
            label: "Revisions",
            data: [0, 1, 2, 1, 1],
            backgroundColor: "#8b5cf6",
            borderRadius: 4,
          },
          {
            label: "Rejected",
            data: [0, 0, 1, 1, 0],
            backgroundColor: "#ef4444",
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
            labels: { boxWidth: 10, font: { size: 11 } },
          },
        },
        scales: {
          x: { grid: { display: !1 } },
          y: { beginAtZero: !0, ticks: { stepSize: 1 } },
        },
      },
    })));
  const l = document.getElementById("chart-team-performance");
  if (l) {
    chartTeam && chartTeam.destroy();
    const e = FDState.getTeams(),
      t = e.map((e) => e.name),
      n = e.map((e) => {
        const t = FDState.getProject(e.activeProjectId);
        return t ? t.progress : 15;
      });
    chartTeam = new Chart(l, {
      type: "bar",
      data: {
        labels: t,
        datasets: [
          {
            label: "Milestone Progress (%)",
            data: n,
            backgroundColor: ["#6366f1", "#10b981", "#f59e0b", "#94a3b8"],
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: !0,
        maintainAspectRatio: !1,
        plugins: { legend: { display: !1 } },
        scales: {
          x: { max: 100, beginAtZero: !0, ticks: { callback: (e) => e + "%" } },
          y: { grid: { display: !1 } },
        },
      },
    });
  }
}
function renderOverdueTable() {
  const e = document.getElementById("overdue-table-body");
  if (!e) return;
  const t = FDState.getTasks().filter(
    (e) => "done" !== e.status && isOverdue(e.dueDate),
  );
  ((document.getElementById("overdue-count-badge").textContent =
    `${t.length} Overdue`),
    0 !== t.length
      ? (e.innerHTML = t
          .map((e) => {
            const t = FDState.getProject(e.projectId),
              n = FDState.getUser(e.assigneeId),
              a = Math.abs(daysUntil(e.dueDate) || 1);
            return `\n          <tr>\n            <td>\n              <div class="fw-bold" style="color:var(--fd-text-primary);font-size:0.875rem">${e.title}</div>\n              <div class="text-muted" style="font-size:0.75rem">${truncate(e.description, 50)}</div>\n            </td>\n            <td>\n              <span class="fd-badge fd-badge-primary">${t ? t.title : "General"}</span>\n            </td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.assigneeId, "xs")}\n                <span style="font-size:0.85rem">${n?.name || "Unassigned"}</span>\n              </div>\n            </td>\n            <td>${priorityBadge(e.priority)}</td>\n            <td style="font-size:0.85rem">${formatDate(e.dueDate)}</td>\n            <td>\n              <span class="badge bg-danger-subtle text-danger fw-bold px-2 py-1">\n                <i class="bi bi-exclamation-circle-fill me-1"></i> ${a}d overdue\n              </span>\n            </td>\n            <td class="text-end">\n              <button class="btn-fd-secondary btn-sm py-1 px-2" onclick="sendReminder('${e.id}', '${e.assigneeId}')">\n                <i class="bi bi-bell-fill text-warning"></i> Ping\n              </button>\n            </td>\n          </tr>\n        `;
          })
          .join(""))
      : (e.innerHTML =
          '\n          <tr>\n            <td colspan="7">\n              <div class="fd-empty py-4">\n                <i class="bi bi-check-circle-fill text-success" style="font-size:2rem"></i>\n                <div class="fd-empty-title">All Tasks On Track</div>\n                <div class="fd-empty-desc">No tasks are currently overdue.</div>\n              </div>\n            </td>\n          </tr>\n        '));
}
function sendReminder(e, t) {
  const n = FDState.getUser(t);
  FDToast.success(
    "Reminder Sent",
    `Notification ping dispatched to ${n?.name || "Assignee"}.`,
  );
}
function renderCategoryTable() {
  const e = document.getElementById("category-table-body");
  if (!e) return;
  const t = FDState.getProjects();
  e.innerHTML = [
    "Web Development",
    "Artificial Intelligence",
    "Information Systems",
    "Blockchain",
    "Mobile Web",
    "Education Technology",
  ]
    .map((e) => {
      const n = t.filter((t) => t.category === e),
        a = n.length,
        s = a
          ? Math.round(n.reduce((e, t) => e + (t.progress || 0), 0) / a)
          : 0,
        r = n.filter((e) => "approved" === e.proposalStatus).length,
        d = a ? Math.round((r / a) * 100) : 0,
        o = a
          ? Math.round(
              (n.filter((e) => "completed" === e.status).length / a) * 100,
            )
          : 0;
      return `\n          <tr>\n            <td>\n              <span class="fd-badge fd-badge-info">${e}</span>\n            </td>\n            <td class="fw-semibold">${a}</td>\n            <td style="min-width:160px">\n              <div class="d-flex justify-content-between mb-1" style="font-size:0.75rem">\n                <span>Cohort Avg</span>\n                <span class="fw-bold">${s}%</span>\n              </div>\n              <div class="fd-progress">\n                <div class="fd-progress-bar" style="width:${s}%"></div>\n              </div>\n            </td>\n            <td>\n              <span class="badge ${d >= 70 ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning"} fw-bold">\n                ${d}%\n              </span>\n            </td>\n            <td>\n              <span class="text-muted fw-semibold">${o}% finalized</span>\n            </td>\n          </tr>\n        `;
    })
    .join("");
}
function exportAnalyticsReport() {
  const e = FDState.getProjects().map((e) => [
    e.category,
    e.title,
    e.proposalStatus,
    (e.progress || 0) + "%",
    FDState.userName(e.leaderId),
    e.dueDate || "N/A",
  ]);
  exportToCSV(
    ["Category", "Title", "Proposal Status", "Progress", "Leader", "Due Date"],
    e,
    "flowdesk-academic-analytics.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (renderStats(), initAllCharts(), renderOverdueTable(), renderCategoryTable());
});
