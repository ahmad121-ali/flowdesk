let statusChartInstance = null;
let submissionsChartInstance = null;

function renderDashboardStats() {
  const stats = FDState.getStats();
  const users = FDState.getUsers();
  const projects = FDState.getProjects();
  const teams = FDState.getTeams();

  const activeProjects = projects.filter(
    (p) =>
      (p.proposalStatus === "approved" || p.status === "approved" || p.status === "in-progress" || p.status === "in_progress") &&
      p.status !== "completed" &&
      p.status !== "archived",
  ).length;
  const pendingCount = projects.filter((p) => p.proposalStatus === "pending").length;
  const approvedCount = projects.filter((p) => p.proposalStatus === "approved").length;
  const revisionCount = projects.filter((p) => p.proposalStatus === "revision").length;
  const rejectedCount = projects.filter((p) => p.proposalStatus === "rejected").length;
  const activeTeamsCount = teams.filter((t) => t.status === "active").length;

  document.getElementById("stat-total-users").textContent = users.length;
  document.getElementById("stat-active-projects").textContent = activeProjects;
  document.getElementById("stat-pending-proposals").textContent = pendingCount;
  document.getElementById("top-pending-badge").textContent = pendingCount;
  document.getElementById("stat-approved-projects").textContent = approvedCount;
  document.getElementById("stat-rejected-proposals").textContent = rejectedCount;
  document.getElementById("stat-overdue-tasks").textContent = stats.overdueTasks;

  document.getElementById("legend-approved").textContent = approvedCount;
  document.getElementById("legend-pending").textContent = pendingCount;
  document.getElementById("legend-revision").textContent = revisionCount;
  document.getElementById("legend-rejected").textContent = rejectedCount;
  document.getElementById("total-projects-badge").textContent = `${projects.length} Total`;

  const teamsCountEl = document.getElementById("teams-active-count");
  if (teamsCountEl) {
    teamsCountEl.textContent = `${activeTeamsCount} Active Team${activeTeamsCount === 1 ? "" : "s"}`;
  }
}

function buildWeeklyFallback() {
  const projects = FDState.getProjects();
  const deliverables = FDState.getDeliverables();
  const labels = [];
  const proposals = [];
  const reviewed = [];
  const now = new Date();

  for (let i = 5; i >= 0; i--) {
    const start = new Date(now);
    start.setDate(now.getDate() - i * 7);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(start.getDate() + 7);

    labels.push(start.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    proposals.push(
      projects.filter((p) => {
        const dt = p.submittedAt || p.createdAt;
        if (!dt) return false;
        const d = new Date(dt);
        return d >= start && d < end;
      }).length,
    );
    reviewed.push(
      deliverables.filter((d) => {
        const dt = d.reviewedAt || d.submittedAt;
        if (!dt) return false;
        const parsed = new Date(dt);
        return parsed >= start && parsed < end;
      }).length,
    );
  }
  return { labels, proposals, deliverables: reviewed };
}

function renderCharts() {
  const projects = FDState.getProjects();
  const approved = projects.filter((p) => p.proposalStatus === "approved").length;
  const pending = projects.filter((p) => p.proposalStatus === "pending").length;
  const revision = projects.filter((p) => p.proposalStatus === "revision").length;
  const rejected = projects.filter((p) => p.proposalStatus === "rejected").length;

  const statusCanvas = document.getElementById("chart-project-status");
  if (statusCanvas) {
    if (statusChartInstance) statusChartInstance.destroy();
    statusChartInstance = new Chart(statusCanvas, {
      type: "doughnut",
      data: {
        labels: ["Approved", "Pending", "Revision", "Rejected"],
        datasets: [
          {
            data: [approved, pending, revision, rejected],
            backgroundColor: ["#10b981", "#f59e0b", "#8b5cf6", "#ef4444"],
            borderWidth: 2,
            borderColor: "#ffffff",
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: { label: (ctx) => ` ${ctx.label}: ${ctx.raw} project(s)` },
          },
        },
        cutout: "72%",
      },
    });
  }

  const analytics = FDState.getAnalytics();
  const weekly = analytics?.weeklySubmissions || buildWeeklyFallback();
  const totalWeekly = [...(weekly.proposals || []), ...(weekly.deliverables || [])].reduce(
    (sum, val) => sum + (Number(val) || 0),
    0,
  );
  const velocityBadge = document.getElementById("weekly-velocity-badge");
  if (velocityBadge) {
    velocityBadge.textContent = `${totalWeekly} submission${totalWeekly === 1 ? "" : "s"}`;
    velocityBadge.className = totalWeekly > 0 ? "text-success" : "text-muted";
  }

  const subCanvas = document.getElementById("chart-weekly-submissions");
  if (subCanvas) {
    if (submissionsChartInstance) submissionsChartInstance.destroy();
    submissionsChartInstance = new Chart(subCanvas, {
      type: "bar",
      data: {
        labels: weekly.labels || [],
        datasets: [
          {
            label: "Proposals Submitted",
            data: weekly.proposals || [],
            backgroundColor: "#6366f1",
            borderRadius: 4,
          },
          {
            label: "Deliverables Reviewed",
            data: weekly.deliverables || [],
            backgroundColor: "#06b6d4",
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: "top",
            labels: { boxWidth: 12, font: { size: 11, family: "Inter" } },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 1 } },
        },
      },
    });
  }
}

function renderPendingQueue() {
  const container = document.getElementById("pending-queue-list");
  if (!container) return;
  const pending = FDState.getProjects((p) => p.proposalStatus === "pending");

  if (!pending.length) {
    container.innerHTML = `
      <div class="fd-empty py-4">
        <i class="bi bi-check-circle-fill text-success" style="font-size:2rem"></i>
        <div class="fd-empty-title">Queue is Clean</div>
        <div class="fd-empty-desc">No proposals waiting for teacher review.</div>
      </div>`;
    return;
  }

  container.innerHTML = pending
    .map((proj, idx) => {
      const leader = proj.leader || FDState.getUser(proj.leaderId);
      const team = proj.team || FDState.getTeam(proj.teamId);
      return `
        <div class="p-3 mb-2 rounded border" style="background:var(--fd-bg-primary);transition:transform 0.2s">
          <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
            <span class="fd-badge fd-badge-warning">Queue #${proj.queuePosition || idx + 1}</span>
            <span class="text-muted" style="font-size:0.75rem">${formatDate(proj.submittedAt || proj.createdAt)}</span>
          </div>
          <div style="font-weight:700;font-size:0.9rem;margin-bottom:0.25rem;color:var(--fd-text-primary)">${proj.title}</div>
          <div class="d-flex align-items-center gap-2 mb-3" style="font-size:0.8rem;color:var(--fd-text-secondary)">
            ${avatarHtml(proj.leaderId, "xs")}
            <span>${leader?.name || "Unknown"} (${team?.name || "Unassigned Team"})</span>
          </div>
          <div class="d-flex align-items-center justify-content-between pt-2 border-top">
            <span class="fd-badge fd-badge-info">${proj.category || "General"}</span>
            <a href="../admin/approvals.html" class="btn-fd-primary btn-sm py-1 px-3">
              <i class="bi bi-pencil-square"></i> Review
            </a>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderRecentActivity() {
  const container = document.getElementById("recent-activity-list");
  if (!container) return;
  const logs = FDState.getActivityLog().slice(0, 5);

  if (!logs.length) {
    container.innerHTML = '<div class="text-muted text-center py-3">No recent activities</div>';
    return;
  }

  container.innerHTML = logs
    .map((log) => {
      const actor = log.user || FDState.getUser(log.userId);
      const icon = log.icon || "bi-activity";
      const color = log.color || "primary";
      return `
        <div class="fd-activity-item py-2">
          <div class="fd-activity-icon" style="background:var(--fd-${color}-light, rgba(99,102,241,0.12)); color:var(--fd-${color}, var(--fd-accent)); font-size:0.8rem">
            <i class="bi ${icon}"></i>
          </div>
          <div class="fd-activity-content">
            <div class="fd-activity-text">
              <strong>${actor?.name || "User"}</strong> ${(log.action || "").replace(/_/g, " ")}
              ${log.entityTitle ? `<span class="text-accent">"${truncate(log.entityTitle, 32)}"</span>` : ""}
            </div>
            <div class="fd-activity-time">${FDState.relativeTime(log.timestamp)}</div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderTeamsTable() {
  const tbody = document.getElementById("teams-table-body");
  if (!tbody) return;
  const teams = FDState.getTeams();

  if (!teams.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" class="text-center text-muted py-4">No teams created yet.</td>
      </tr>`;
    return;
  }

  tbody.innerHTML = teams
    .map((team) => {
      const leader = team.leader || FDState.getUser(team.leaderId);
      const project = FDState.getProject(team.activeProjectId);
      const progress = project ? project.progress || 0 : 0;
      const memberIds = team.memberIds || (team.members ? team.members.map((m) => m.id) : []);
      const avatars = memberIds.map((id) => avatarHtml(id, "xs")).join("");
      const badgeColor = team.status === "active" ? "success" : "muted";
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="fd-avatar fd-avatar-sm" style="background:var(--fd-grad-primary)">
                ${(team.name || "TM").slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div style="font-weight:600;color:var(--fd-text-primary)">${team.name}</div>
                <div class="text-muted" style="font-size:0.75rem">Code: <code>${team.inviteCode || "—"}</code></div>
              </div>
            </div>
          </td>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${avatarHtml(team.leaderId, "sm")}
              <span style="font-size:0.85rem">${leader?.name || "Unassigned"}</span>
            </div>
          </td>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div class="fd-avatar-group">
                ${avatars || '<span class="text-muted" style="font-size:0.75rem">No members</span>'}
              </div>
              <span class="fd-badge fd-badge-muted">${memberIds.length}/${team.capacity || 5}</span>
            </div>
          </td>
          <td>
            <div style="font-weight:500;font-size:0.875rem">
              ${project ? project.title : '<span class="text-muted">None assigned</span>'}
            </div>
            <div class="text-muted" style="font-size:0.75rem">${project?.category || "—"}</div>
          </td>
          <td style="min-width:140px">
            <div class="d-flex align-items-center justify-content-between mb-1" style="font-size:0.75rem">
              <span>Progress</span>
              <span style="font-weight:600">${progress}%</span>
            </div>
            <div class="fd-progress">
              <div class="fd-progress-bar" style="width:${progress}%"></div>
            </div>
          </td>
          <td>
            <span class="fd-badge fd-badge-${badgeColor}">${team.status || "active"}</span>
          </td>
          <td class="text-end">
            <a href="../admin/teams.html" class="btn-fd-icon" title="View Team Details">
              <i class="bi bi-chevron-right"></i>
            </a>
          </td>
        </tr>
      `;
    })
    .join("");
}

function populateLeaderSelect() {
  const select = document.getElementById("new-proj-leader");
  if (!select) return;
  const leaders = FDState.getUsers((u) => u.role === "leader");
  if (!leaders.length) {
    select.innerHTML = '<option value="">No team leaders available</option>';
    return;
  }
  select.innerHTML = leaders
    .map((u) => `<option value="${u.id}">${u.name} (${u.department || "CS"})</option>`)
    .join("");
}

async function handleQuickCreateProject(event) {
  event.preventDefault();
  const title = document.getElementById("new-proj-title").value.trim();
  const category = document.getElementById("new-proj-category").value;
  const leaderId = document.getElementById("new-proj-leader").value;
  const description = document.getElementById("new-proj-desc").value.trim();
  const techRaw = document.getElementById("new-proj-tech").value;
  const dueDate = document.getElementById("new-proj-due").value;

  if (!title || !description) {
    FDToast.error("Validation Error", "Title and Description are required.");
    return;
  }

  const leader = leaderId ? FDState.getUser(leaderId) : null;
  const teamId = leader?.teamId || null;
  const technologies = techRaw
    ? techRaw.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  try {
    const created = await FDState.addProject({
      title,
      description,
      category,
      leader_id: leaderId || null,
      team_id: teamId,
      technologies,
      dueDate: dueDate || null,
    });
    await FDState.syncFromBackend();
    FDModal.close("modal-create-project");
    FDToast.success("Project Created", `"${created?.title || title}" has been successfully created.`);
    event.target.reset();
    renderAllDashboard();
  } catch (err) {
    FDToast.error("Creation Failed", err.message || "Could not create project.");
  }
}

function exportOverviewCSV() {
  const rows = FDState.getProjects().map((p) => [
    p.id,
    p.title,
    p.category,
    p.proposalStatus,
    p.progress || 0,
    p.leader?.name || FDState.userName(p.leaderId),
    p.dueDate || "N/A",
  ]);
  exportToCSV(
    ["Project ID", "Title", "Category", "Proposal Status", "Progress (%)", "Leader", "Due Date"],
    rows,
    "flowdesk-projects-overview.csv",
  );
}

function renderAllDashboard() {
  renderDashboardStats();
  renderCharts();
  renderPendingQueue();
  renderRecentActivity();
  renderTeamsTable();
  populateLeaderSelect();
}

document.addEventListener("DOMContentLoaded", renderAllDashboard);
document.addEventListener("fd:synced", renderAllDashboard);
