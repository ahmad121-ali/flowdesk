let extraLogsLoaded = !1;
function populateFilterOptions() {
  const e = FDState.getUsers(),
    t = FDState.getProjects(),
    n = document.getElementById("filter-user");
  let i = '<option value="all">All Users</option>';
  (e.forEach((e) => {
    i += `<option value="${e.id}">${escapeHtml(e.name)} (${e.role})</option>`;
  }),
    n && (n.innerHTML = i));
  const r = document.getElementById("filter-project");
  let o = '<option value="all">All Projects</option>';
  (t.forEach((e) => {
    o += `<option value="${e.id}">${escapeHtml(e.title)}</option>`;
  }),
    r && (r.innerHTML = o));
}
function escapeHtml(e) {
  return e
    ? String(e)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
    : "";
}
function formatActionText(e, t) {
  t && t.name;
  const n = e.entityTitle || e.entityId || "an item";
  return (
    {
      submitted_proposal: `submitted a project proposal for <strong>${escapeHtml(n)}</strong>`,
      approved_project: `approved the project <strong>${escapeHtml(n)}</strong>`,
      rejected_project: `rejected the proposal for <strong>${escapeHtml(n)}</strong>`,
      requested_revision: `requested revisions on proposal <strong>${escapeHtml(n)}</strong>`,
      created_task: `created a new task <strong>${escapeHtml(n)}</strong>`,
      moved_task: `moved task <strong>${escapeHtml(n)}</strong> to a new workflow column`,
      completed_task: `marked task <strong>${escapeHtml(n)}</strong> as completed`,
      submitted_deliverable: `uploaded deliverable <strong>${escapeHtml(n)}</strong> for review`,
      accepted_deliverable: `approved and accepted deliverable <strong>${escapeHtml(n)}</strong>`,
      invited_member: `sent a team membership invitation to <strong>${escapeHtml(n)}</strong>`,
      milestone_completed: `marked milestone <strong>${escapeHtml(n)}</strong> as achieved`,
    }[e.action] ||
    `performed action <em>${escapeHtml(e.action)}</em> on <strong>${escapeHtml(n)}</strong>`
  );
}
function getColorClass(e) {
  return (
    {
      primary: "border-primary text-primary bg-primary-subtle",
      success: "border-success text-success bg-success-subtle",
      danger: "border-danger text-danger bg-danger-subtle",
      warning: "border-warning text-warning bg-warning-subtle",
      violet: "border-purple text-purple bg-secondary-subtle",
      cyan: "border-info text-info bg-info-subtle",
    }[e] || "border-primary text-primary bg-primary-subtle"
  );
}
function renderTimeline() {
  const e =
      document.getElementById("filter-search")?.value.trim().toLowerCase() ||
      "",
    t = document.getElementById("filter-user")?.value || "all",
    n = document.getElementById("filter-project")?.value || "all",
    i = document.getElementById("filter-type")?.value || "all";
  let r = FDState.getActivityLog();
  r = r.slice().sort((e, t) => new Date(t.timestamp) - new Date(e.timestamp));
  const o = r.filter((r) => {
      if ("all" !== t && r.userId !== t) return !1;
      if ("all" !== i && r.entity !== i) return !1;
      if ("all" !== n) {
        const e = FDState.getProject(n),
          t = e ? e.title.toLowerCase() : "";
        if (
          r.entityId !== n &&
          !(r.entityTitle || "").toLowerCase().includes(t)
        )
          return !1;
      }
      if (e) {
        const t = FDState.getUser(r.userId),
          n = t ? t.name.toLowerCase() : "",
          i = (r.entityTitle || "").toLowerCase(),
          o = (r.action || "").toLowerCase();
        if (!n.includes(e) && !i.includes(e) && !o.includes(e)) return !1;
      }
      return !0;
    }),
    a = r.length,
    l = r.filter((e) =>
      [
        "approved_project",
        "rejected_project",
        "requested_revision",
        "accepted_deliverable",
      ].includes(e.action),
    ).length,
    s = r.filter((e) =>
      ["created_task", "moved_task", "completed_task"].includes(e.action),
    ).length,
    d = r.filter((e) =>
      ["submitted_deliverable", "accepted_deliverable"].includes(e.action),
    ).length;
  ((document.getElementById("stat-total-events").textContent = a),
    (document.getElementById("stat-approvals").textContent = l),
    (document.getElementById("stat-tasks").textContent = s),
    (document.getElementById("stat-deliverables").textContent = d));
  const c = document.getElementById("timeline-container"),
    m = document.getElementById("timeline-empty"),
    p = document.getElementById("load-more-section");
  if (!o.length)
    return (
      (c.innerHTML = ""),
      (m.style.display = "flex"),
      void (p.style.display = "none")
    );
  ((m.style.display = "none"), (p.style.display = "block"));
  const g = new Date(),
    u = new Date(g.getFullYear(), g.getMonth(), g.getDate()),
    y = new Date(u);
  y.setDate(y.getDate() - y.getDay());
  let v = "",
    f = "";
  (o.forEach((e) => {
    const t = new Date(e.timestamp);
    let n = "Earlier";
    (t >= u ? (n = "Today") : t >= y && (n = "This Week"),
      n !== v &&
        ((v = n),
        (f += `\n            <div class="fd-timeline-date-divider">\n              <span>${n}</span>\n            </div>\n          `)));
    const i = FDState.getUser(e.userId),
      r = formatActionText(e, i),
      o = FDState.relativeTime(e.timestamp),
      a = formatDateTime(e.timestamp),
      l = getColorClass(e.color),
      s = `fd-entity-${e.entity || "project"}`;
    f += `\n          <div class="fd-timeline-item" data-activity-id="${e.id}">\n            <div class="fd-timeline-dot ${l}" title="${e.action}">\n              <i class="bi ${e.icon || "bi-activity"}"></i>\n            </div>\n            <div class="fd-timeline-content">\n              <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">\n                <div class="d-flex align-items-center gap-2">\n                  ${avatarHtml(e.userId, "xs")}\n                  <span style="font-size:0.8125rem;font-weight:700;color:var(--fd-text-primary)">\n                    ${escapeHtml(i ? i.name : "Unknown User")}\n                  </span>\n                  <span class="fd-entity-pill ${s}">${escapeHtml(e.entity)}</span>\n                </div>\n                <div style="font-size:0.72rem;color:var(--fd-text-tertiary)" title="${a}">\n                  <i class="bi bi-clock me-1"></i>${o}\n                </div>\n              </div>\n              <div class="fd-activity-text mb-1" style="font-size:0.85rem">\n                ${r}\n              </div>\n              <div class="d-flex align-items-center justify-content-between mt-2 pt-2 border-top" style="font-size:0.75rem;color:var(--fd-text-tertiary)">\n                <span>Event ID: <code>${e.id}</code></span>\n                <span>${a}</span>\n              </div>\n            </div>\n          </div>\n        `;
  }),
    (c.innerHTML = f));
}
function addSampleActivity() {
  const e = FDState.getCurrentUser(),
    t = [
      {
        action: "moved_task",
        entity: "task",
        title: "Interactive Kanban Board",
        icon: "bi-kanban",
        color: "cyan",
      },
      {
        action: "submitted_deliverable",
        entity: "deliverable",
        title: "Sprint Retrospective Report",
        icon: "bi-upload",
        color: "violet",
      },
      {
        action: "created_task",
        entity: "task",
        title: "Refactor notification pipeline",
        icon: "bi-plus-circle",
        color: "primary",
      },
    ],
    n = t[Math.floor(Math.random() * t.length)];
  (FDState.addActivityLog(
    e.id,
    n.action,
    n.entity,
    "tk_demo",
    n.title,
    n.icon,
    n.color,
  ),
    FDToast.success(
      "Activity Logged",
      `Recorded "${n.title}" event to stream.`,
    ),
    renderTimeline());
}
document.addEventListener("DOMContentLoaded", () => {
  (populateFilterOptions(),
    renderTimeline(),
    document
      .getElementById("filter-search")
      ?.addEventListener("input", renderTimeline),
    document
      .getElementById("filter-user")
      ?.addEventListener("change", renderTimeline),
    document
      .getElementById("filter-project")
      ?.addEventListener("change", renderTimeline),
    document
      .getElementById("filter-type")
      ?.addEventListener("change", renderTimeline),
    document
      .getElementById("btn-reset-filters")
      ?.addEventListener("click", () => {
        ((document.getElementById("filter-search").value = ""),
          (document.getElementById("filter-user").value = "all"),
          (document.getElementById("filter-project").value = "all"),
          (document.getElementById("filter-type").value = "all"),
          renderTimeline(),
          FDToast.info("Filters Reset", "Showing all activity events."));
      }),
    document.getElementById("btn-load-more")?.addEventListener("click", () => {
      ([
        {
          id: "a_hist_1",
          userId: "u1",
          action: "approved_project",
          entity: "project",
          entityId: "p6",
          entityTitle: "E-Learning Platform for Coding",
          timestamp: "2024-03-05T09:00:00Z",
          icon: "bi-check-circle",
          color: "success",
        },
        {
          id: "a_hist_2",
          userId: "u4",
          action: "submitted_proposal",
          entity: "project",
          entityId: "p6",
          entityTitle: "E-Learning Platform for Coding",
          timestamp: "2024-03-01T14:30:00Z",
          icon: "bi-file-earmark-plus",
          color: "primary",
        },
        {
          id: "a_hist_3",
          userId: "u1",
          action: "milestone_completed",
          entity: "project",
          entityId: "p6",
          entityTitle: "Initial Architecture Approval",
          timestamp: "2024-04-10T11:20:00Z",
          icon: "bi-trophy",
          color: "warning",
        },
      ].forEach((e) => {
        FDState.getActivityLog().some((t) => t.id === e.id) ||
          FDState.getActivityLog().push(e);
      }),
        FDToast.success(
          "Historical Archive Loaded",
          "Added 3 older project milestones to feed.",
        ),
        renderTimeline());
    }));
});
