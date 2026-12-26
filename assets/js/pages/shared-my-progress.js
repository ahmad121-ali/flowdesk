function renderMyProgress() {
  const t = FDState.getCurrentUser(),
    s = FDState.getTasks((s) => String(s.assigneeId) === String(t.id)),
    e = s.filter((t) => "done" === t.status).length,
    i = s.filter((t) => "in-progress" === t.status).length,
    a = s.filter((t) => "todo" === t.status).length,
    d = s.filter((t) => "backlog" === t.status).length,
    c = s.filter(
      (t) =>
        "done" !== t.status && t.dueDate && new Date(t.dueDate) < new Date(),
    ).length,
    n = s.length ? Math.round((e / s.length) * 100) : 0;
  document.getElementById("progress-stats").innerHTML =
    `\n      <div class="col-md-3 col-6"><div class="fd-stat-card success"><div class="fd-stat-icon success"><i class="bi bi-check-circle"></i></div><div class="fd-stat-value text-success-fd">${e}</div><div class="fd-stat-label">Completed</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card violet"><div class="fd-stat-icon violet"><i class="bi bi-arrow-right-circle"></i></div><div class="fd-stat-value" style="color:var(--fd-violet)">${i}</div><div class="fd-stat-label">In Progress</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card warning"><div class="fd-stat-icon warning"><i class="bi bi-exclamation-triangle"></i></div><div class="fd-stat-value text-warning-fd">${c}</div><div class="fd-stat-label">Overdue</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card cyan"><div class="fd-stat-icon cyan"><i class="bi bi-percent"></i></div><div class="fd-stat-value" style="color:var(--fd-cyan)">${n}%</div><div class="fd-stat-label">Completion Rate</div></div></div>\n    `;
  const l = [
      { label: "Done", count: e, color: "var(--fd-success)" },
      { label: "In Progress", count: i, color: "var(--fd-violet)" },
      { label: "To Do", count: a, color: "var(--fd-accent)" },
      { label: "Backlog", count: d, color: "var(--fd-text-tertiary)" },
    ],
    o = s.length || 1;
  document.getElementById("progress-breakdown").innerHTML = l
    .map(
      (t) =>
        `\n      <div class="mb-3">\n        <div class="d-flex justify-content-between mb-1" style="font-size:0.85rem">\n          <span style="font-weight:600;color:var(--fd-text-primary)">${t.label}</span>\n          <span class="text-muted">${t.count} tasks (${Math.round((t.count / o) * 100)}%)</span>\n        </div>\n        <div class="fd-progress">\n          <div class="fd-progress-bar" style="width:${Math.round((t.count / o) * 100)}%;background:${t.color}"></div>\n        </div>\n      </div>\n    `,
    )
    .join("");
  const v = FDState.getActivityLog((s) => String(s.userId) === String(t.id)).slice(0, 10),
    r = document.getElementById("my-activity-log");
  0 === v.length
    ? (r.innerHTML =
        '<div class="text-muted" style="font-size:0.875rem">No recent activity recorded.</div>')
    : (r.innerHTML = v
        .map(
          (t) =>
            `\n        <div class="fd-activity-item py-2 border-bottom">\n          <div class="fd-activity-icon" style="background:var(--fd-accent-light);color:var(--fd-accent)">\n            <i class="bi ${t.icon || "bi-activity"}"></i>\n          </div>\n          <div class="fd-activity-content">\n            <div class="fd-activity-text" style="font-size:0.8rem">${t.action.replace(/_/g, " ")}: <strong>${t.entityTitle || ""}</strong></div>\n            <div class="fd-activity-time">${FDState.relativeTime(t.timestamp)}</div>\n          </div>\n        </div>`,
        )
        .join(""));
}
document.addEventListener("DOMContentLoaded", renderMyProgress);
document.addEventListener("fd:synced", renderMyProgress);
