function populateFilterOptions() {
  const users = FDState.getUsers();
  const projects = FDState.getProjects();
  const userSelect = document.getElementById("filter-user");
  if (userSelect) {
    const prev = userSelect.value || "all";
    userSelect.innerHTML =
      '<option value="all">All Users</option>' +
      users.map((u) => `<option value="${u.id}">${escapeHtml(u.name)} (${u.role})</option>`).join("");
    userSelect.value = prev;
  }
  const projSelect = document.getElementById("filter-project");
  if (projSelect) {
    const prev = projSelect.value || "all";
    projSelect.innerHTML =
      '<option value="all">All Projects</option>' +
      projects.map((p) => `<option value="${p.id}">${escapeHtml(p.title)}</option>`).join("");
    projSelect.value = prev;
  }
}

function escapeHtml(val) {
  return val
    ? String(val)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
    : "";
}

function formatActionText(log) {
  const title = log.entityTitle || log.entityId || "an item";
  return (
    {
      submitted_proposal: `submitted a project proposal for <strong>${escapeHtml(title)}</strong>`,
      approved_project: `approved the project <strong>${escapeHtml(title)}</strong>`,
      rejected_project: `rejected the proposal for <strong>${escapeHtml(title)}</strong>`,
      requested_revision: `requested revisions on proposal <strong>${escapeHtml(title)}</strong>`,
      created_task: `created a new task <strong>${escapeHtml(title)}</strong>`,
      moved_task: `moved task <strong>${escapeHtml(title)}</strong> to a new workflow column`,
      completed_task: `marked task <strong>${escapeHtml(title)}</strong> as completed`,
      submitted_deliverable: `uploaded deliverable <strong>${escapeHtml(title)}</strong> for review`,
      accepted_deliverable: `approved and accepted deliverable <strong>${escapeHtml(title)}</strong>`,
      invited_member: `sent a team membership invitation to <strong>${escapeHtml(title)}</strong>`,
      milestone_completed: `marked milestone <strong>${escapeHtml(title)}</strong> as achieved`,
    }[log.action] ||
    `performed action <em>${escapeHtml((log.action || "").replace(/_/g, " "))}</em> on <strong>${escapeHtml(title)}</strong>`
  );
}

function getColorClass(color) {
  return (
    {
      primary: "border-primary text-primary bg-primary-subtle",
      success: "border-success text-success bg-success-subtle",
      danger: "border-danger text-danger bg-danger-subtle",
      warning: "border-warning text-warning bg-warning-subtle",
      violet: "border-purple text-purple bg-secondary-subtle",
      cyan: "border-info text-info bg-info-subtle",
    }[color] || "border-primary text-primary bg-primary-subtle"
  );
}

function renderTimeline() {
  const query = document.getElementById("filter-search")?.value.trim().toLowerCase() || "";
  const userFilter = document.getElementById("filter-user")?.value || "all";
  const projectFilter = document.getElementById("filter-project")?.value || "all";
  const typeFilter = document.getElementById("filter-type")?.value || "all";

  const logs = FDState.getActivityLog()
    .slice()
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  const filtered = logs.filter((log) => {
    if (userFilter !== "all" && String(log.userId) !== String(userFilter)) return false;
    if (typeFilter !== "all" && log.entity !== typeFilter) return false;
    if (projectFilter !== "all") {
      const proj = FDState.getProject(projectFilter);
      const projTitle = proj ? (proj.title || "").toLowerCase() : "";
      if (
        String(log.entityId) !== String(projectFilter) &&
        !(log.entityTitle || "").toLowerCase().includes(projTitle)
      ) {
        return false;
      }
    }
    if (query) {
      const user = log.user || FDState.getUser(log.userId);
      const name = user ? (user.name || "").toLowerCase() : "";
      const title = (log.entityTitle || "").toLowerCase();
      const action = (log.action || "").toLowerCase();
      if (!name.includes(query) && !title.includes(query) && !action.includes(query)) return false;
    }
    return true;
  });

  document.getElementById("stat-total-events").textContent = logs.length;
  document.getElementById("stat-approvals").textContent = logs.filter((e) =>
    ["approved_project", "rejected_project", "requested_revision", "accepted_deliverable"].includes(e.action),
  ).length;
  document.getElementById("stat-tasks").textContent = logs.filter((e) =>
    ["created_task", "moved_task", "completed_task"].includes(e.action),
  ).length;
  document.getElementById("stat-deliverables").textContent = logs.filter((e) =>
    ["submitted_deliverable", "accepted_deliverable"].includes(e.action),
  ).length;

  const container = document.getElementById("timeline-container");
  const emptyEl = document.getElementById("timeline-empty");
  const loadMoreEl = document.getElementById("load-more-section");

  if (!filtered.length) {
    container.innerHTML = "";
    emptyEl.style.display = "flex";
    if (loadMoreEl) loadMoreEl.style.display = "none";
    return;
  }

  emptyEl.style.display = "none";
  if (loadMoreEl) loadMoreEl.style.display = "block";

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const weekStart = new Date(todayStart);
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());

  let currentBucket = "";
  let html = "";

  filtered.forEach((log) => {
    const dt = new Date(log.timestamp);
    let bucket = "Earlier";
    if (dt >= todayStart) bucket = "Today";
    else if (dt >= weekStart) bucket = "This Week";

    if (bucket !== currentBucket) {
      currentBucket = bucket;
      html += `
        <div class="fd-timeline-date-divider">
          <span>${bucket}</span>
        </div>`;
    }

    const actor = log.user || FDState.getUser(log.userId);
    html += `
      <div class="fd-timeline-item" data-activity-id="${log.id}">
        <div class="fd-timeline-dot ${getColorClass(log.color)}" title="${log.action}">
          <i class="bi ${log.icon || "bi-activity"}"></i>
        </div>
        <div class="fd-timeline-content">
          <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <div class="d-flex align-items-center gap-2">
              ${avatarHtml(log.userId, "xs")}
              <span style="font-size:0.8125rem;font-weight:700;color:var(--fd-text-primary)">
                ${escapeHtml(actor ? actor.name : "Unknown User")}
              </span>
              <span class="fd-entity-pill fd-entity-${log.entity || "project"}">${escapeHtml(log.entity || "event")}</span>
            </div>
            <div style="font-size:0.72rem;color:var(--fd-text-tertiary)" title="${formatDateTime(log.timestamp)}">
              <i class="bi bi-clock me-1"></i>${FDState.relativeTime(log.timestamp)}
            </div>
          </div>
          <div class="fd-activity-text mb-1" style="font-size:0.85rem">
            ${formatActionText(log)}
          </div>
          <div class="d-flex align-items-center justify-content-between mt-2 pt-2 border-top" style="font-size:0.75rem;color:var(--fd-text-tertiary)">
            <span>Event ID: <code>${log.id}</code></span>
            <span>${formatDateTime(log.timestamp)}</span>
          </div>
        </div>
      </div>`;
  });

  container.innerHTML = html;
}

function initActivityPage() {
  populateFilterOptions();
  renderTimeline();
}

document.addEventListener("DOMContentLoaded", () => {
  initActivityPage();
  document.getElementById("filter-search")?.addEventListener("input", renderTimeline);
  document.getElementById("filter-user")?.addEventListener("change", renderTimeline);
  document.getElementById("filter-project")?.addEventListener("change", renderTimeline);
  document.getElementById("filter-type")?.addEventListener("change", renderTimeline);
  document.getElementById("btn-reset-filters")?.addEventListener("click", () => {
    document.getElementById("filter-search").value = "";
    document.getElementById("filter-user").value = "all";
    document.getElementById("filter-project").value = "all";
    document.getElementById("filter-type").value = "all";
    renderTimeline();
    FDToast.info("Filters Reset", "Showing all activity events.");
  });
  document.getElementById("btn-load-more")?.addEventListener("click", async () => {
    try {
      const fresh = await FDApi.activity.getAll({ limit: 150 });
      if (Array.isArray(fresh)) {
        FDState.setActivityLog(fresh);
        renderTimeline();
        FDToast.success("Refreshed", "Activity stream synchronized with server.");
      }
    } catch (err) {
      FDToast.error("Refresh Failed", err.message || "Could not refresh activity log.");
    }
  });
});

document.addEventListener("fd:synced", initActivityPage);
