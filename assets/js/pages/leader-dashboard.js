let doughnutChartInstance = null;
let workloadChartInstance = null;

function getLeaderContext() {
  const user = FDState.getCurrentUser();
  const teams = FDState.getTeams();
  const team =
    teams.find((t) => String(t.leaderId) === String(user.id)) ||
    teams.find((t) => (t.memberIds || []).some((id) => String(id) === String(user.id))) ||
    teams[0] ||
    null;

  const allProjects = FDState.getProjects();
  const leaderProjects = allProjects.filter(
    (p) =>
      String(p.leaderId) === String(user.id) ||
      (team && String(p.teamId) === String(team.id)),
  );
  const projects = leaderProjects.length ? leaderProjects : allProjects;
  const activeProject =
    (team && team.activeProjectId ? FDState.getProject(team.activeProjectId) : null) ||
    projects.find((p) => p.proposalStatus === "approved") ||
    projects[0] ||
    null;

  return { user, team, projects, activeProject };
}

function renderDashboardStats() {
  const { team, projects, activeProject } = getLeaderContext();
  const tasks = activeProject
    ? FDState.getTasks((t) => String(t.projectId) === String(activeProject.id))
    : [];
  const openTasks = tasks.filter((t) => t.status !== "done");
  const inProgressTasks = tasks.filter((t) => t.status === "in-progress");
  const todoTasks = tasks.filter((t) => t.status === "todo" || t.status === "backlog");
  const overdueTasks = tasks.filter((t) => t.status !== "done" && t.dueDate && isOverdue(t.dueDate));
  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];

  document.getElementById("stat-projects-count").textContent = projects.length;
  document.getElementById("stat-members-count").textContent = memberIds.length;
  document.getElementById("stat-open-tasks").textContent = openTasks.length;
  document.getElementById("stat-tasks-breakdown").textContent =
    `${inProgressTasks.length} in progress · ${todoTasks.length} to do`;
  document.getElementById("stat-overdue-tasks").textContent = overdueTasks.length;

  const overdueText = document.getElementById("stat-overdue-text");
  if (overdueTasks.length === 0) {
    overdueText.className = "fd-stat-trend up";
    overdueText.innerHTML = '<i class="bi bi-check-circle"></i><span>All on schedule</span>';
  } else {
    overdueText.className = "fd-stat-trend down";
    overdueText.innerHTML = `<i class="bi bi-clock-history"></i><span>${overdueTasks.length} task${overdueTasks.length === 1 ? "" : "s"} past due</span>`;
  }

  const pct = activeProject ? activeProject.progress || 0 : 0;
  document.getElementById("stat-completion-pct").textContent = `${pct}%`;
  document.getElementById("doughnut-center-pct").textContent = `${pct}%`;

  const projStatusText = document.getElementById("stat-project-status-text");
  if (projStatusText) {
    projStatusText.textContent = activeProject ? truncate(activeProject.title, 24) : "No active project";
  }

  const pb = document.getElementById("stat-projects-breakdown");
  if (pb) {
    const appCnt = projects.filter((p) => p.proposalStatus === "approved").length;
    const penCnt = projects.filter((p) => p.proposalStatus === "pending").length;
    pb.innerHTML = `<span style="color:var(--fd-success);font-weight:600">${appCnt} Approved</span> · <span style="color:var(--fd-warning);font-weight:600">${penCnt} Pending Review</span>`;
  }

  const tc = document.getElementById("stat-team-capacity");
  if (tc) {
    tc.textContent = team ? `${team.name} (${memberIds.length}/${team.capacity || 5} capacity)` : "No team assigned";
  }

  const ts = document.getElementById("leader-team-summary");
  if (ts) {
    ts.textContent = team
      ? `Managing ${team.name} (${memberIds.length} members)${activeProject ? " for " + activeProject.title : ""}`
      : "No team assigned yet";
  }
}

function renderActiveProjectCard() {
  const { activeProject } = getLeaderContext();
  const titleEl = document.getElementById("active-project-title");
  const badgeEl = document.getElementById("active-project-badge");
  const mTextEl = document.getElementById("milestone-completion-text");
  const mBarEl = document.getElementById("milestone-completion-bar");
  const mListEl = document.getElementById("dashboard-milestones-list");
  if (!titleEl || !mListEl) return;

  if (!activeProject) {
    titleEl.textContent = "Project Progress";
    if (badgeEl) {
      badgeEl.className = "fd-badge fd-badge-muted";
      badgeEl.textContent = "No Active Project";
    }
    if (mTextEl) mTextEl.textContent = "0 of 0 Completed";
    if (mBarEl) mBarEl.style.width = "0%";
    mListEl.innerHTML = '<li class="text-muted">No project milestones available yet.</li>';
    return;
  }

  titleEl.textContent = `${activeProject.title} Progress`;
  if (badgeEl) {
    badgeEl.className = `fd-badge fd-badge-${activeProject.proposalStatus === "approved" ? "success" : "warning"}`;
    badgeEl.textContent = (activeProject.status || activeProject.proposalStatus || "active")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase());
  }

  const milestones = activeProject.milestones || [];
  const doneCount = milestones.filter((m) => m.done).length;
  const pct = milestones.length ? Math.round((doneCount / milestones.length) * 100) : 0;

  if (mTextEl) mTextEl.textContent = `${doneCount} of ${milestones.length} Completed`;
  if (mBarEl) mBarEl.style.width = `${pct}%`;

  if (!milestones.length) {
    mListEl.innerHTML = '<li class="text-muted">No milestones defined for this project.</li>';
    return;
  }

  mListEl.innerHTML = milestones
    .map((ms) => {
      const iconCls = ms.done
        ? "bi-check-circle-fill text-success"
        : ms.dueDate && isOverdue(ms.dueDate)
          ? "bi-clock-history text-warning"
          : "bi-circle text-muted";
      const badgeCls = ms.done ? "fd-badge-muted" : ms.dueDate && isOverdue(ms.dueDate) ? "fd-badge-warning" : "fd-badge-muted";
      return `
        <li class="d-flex align-items-center gap-2 mb-2">
          <i class="bi ${iconCls}" style="font-size:0.95rem"></i>
          <span style="color:var(--fd-text-primary)">${ms.title}</span>
          <span class="fd-badge ${badgeCls} ms-auto no-dot">${formatDate(ms.dueDate)}</span>
        </li>`;
    })
    .join("");
}

function renderPendingProposalCard() {
  const container = document.getElementById("pending-proposal-card");
  if (!container) return;
  const { projects } = getLeaderContext();
  const pending = projects.find((p) => p.proposalStatus === "pending" || p.proposalStatus === "revision");

  if (!pending) {
    container.innerHTML = `
      <div class="card" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card)">
        <div class="card-body p-4 text-center">
          <i class="bi bi-check-circle-fill text-success" style="font-size:1.75rem"></i>
          <h6 class="fw-bold mt-2 mb-1" style="color:var(--fd-text-primary)">No Pending Proposals</h6>
          <p class="text-muted mb-3" style="font-size:0.8rem">All your project proposals have been reviewed, or submit a new proposal.</p>
          <a href="../leader/project-proposals.html" class="btn-fd-secondary btn-sm">
            <i class="bi bi-send"></i> Go to Proposals
          </a>
        </div>
      </div>`;
    return;
  }

  const submittedDate = pending.submittedAt || pending.createdAt || pending.startDate;
  const waitDays = submittedDate ? Math.max(0, Math.round((new Date() - new Date(submittedDate)) / 86400000)) : 0;
  const reviewerName = pending.teacher?.name || FDState.userName(pending.teacherId);
  const reviewerText = reviewerName && reviewerName !== "Unknown" ? reviewerName : "Faculty Supervisor";
  const techHtml = (pending.technologies || [])
    .slice(0, 5)
    .map((t) => `<span class="fd-badge fd-badge-muted no-dot">${t}</span>`)
    .join("");

  container.innerHTML = `
    <div class="card" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card);position:relative;overflow:hidden">
      <div style="position:absolute;top:0;left:0;right:0;height:4px;background:var(--fd-grad-warn)"></div>
      <div class="card-header bg-transparent d-flex align-items-center justify-content-between pt-3" style="border-bottom:1px solid var(--fd-border);padding-bottom:0.75rem">
        <div class="d-flex align-items-center gap-2">
          <i class="bi bi-hourglass-top" style="color:var(--fd-warning);font-size:1.1rem"></i>
          <h6 class="mb-0 fw-bold" style="color:var(--fd-text-primary)">Pending Teacher Review</h6>
        </div>
        ${pending.queuePosition ? `<span class="fd-queue-badge"><i class="bi bi-list-ol"></i> #${pending.queuePosition} in Queue</span>` : ""}
      </div>
      <div class="card-body p-3">
        <div class="d-flex align-items-start justify-content-between mb-2">
          <div>
            <h6 class="fw-bold mb-1" style="color:var(--fd-text-primary)">${pending.title}</h6>
            <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">
              Submitted: ${formatDate(submittedDate)} · Reviewer: ${reviewerText}
            </div>
          </div>
          ${statusBadge(pending.proposalStatus)}
        </div>
        <p style="font-size:0.8125rem;color:var(--fd-text-secondary);line-height:1.5;margin-bottom:0.75rem">
          ${truncate(pending.description, 140)}
        </p>
        <div class="d-flex flex-wrap gap-1 mb-3">${techHtml}</div>
        <div class="d-flex align-items-center justify-content-between pt-2 border-top" style="border-color:var(--fd-border-light)!important">
          <span style="font-size:0.75rem;color:var(--fd-text-tertiary)">
            <i class="bi bi-stopwatch"></i> Waiting: ~${waitDays} day${waitDays === 1 ? "" : "s"}
          </span>
          <a href="../leader/project-proposals.html" class="btn-fd-secondary" style="padding:0.35rem 0.8rem;font-size:0.8rem">
            View Proposal <i class="bi bi-arrow-right"></i>
          </a>
        </div>
      </div>
    </div>`;
}

function renderUpcomingDeadlines() {
  const container = document.getElementById("upcoming-deadlines-container");
  if (!container) return;
  const { activeProject } = getLeaderContext();
  const tasks = activeProject
    ? FDState.getTasks((t) => String(t.projectId) === String(activeProject.id) && t.status !== "done")
    : [];
  tasks.sort((a, b) => new Date(a.dueDate || "2099-12-31") - new Date(b.dueDate || "2099-12-31"));
  const top5 = tasks.slice(0, 5);

  if (!top5.length) {
    container.innerHTML = `
      <div class="p-4 text-center text-muted" style="font-size:0.875rem">
        <i class="bi bi-check-circle text-success" style="font-size:1.5rem"></i>
        <p class="mt-2 mb-0">No open tasks due soon!</p>
      </div>`;
    return;
  }

  container.innerHTML = top5
    .map((task) => {
      const overdue = isOverdue(task.dueDate);
      const days = daysUntil(task.dueDate);
      const assignee = FDState.getUser(task.assigneeId);
      let badge = `<span class="fd-badge fd-badge-muted no-dot">${formatDate(task.dueDate)}</span>`;
      if (overdue) {
        badge = '<span class="fd-badge fd-badge-danger"><i class="bi bi-exclamation-circle"></i> Overdue</span>';
      } else if (days === 0) {
        badge = '<span class="fd-badge fd-badge-warning">Due Today</span>';
      } else if (days !== null && days <= 3) {
        badge = `<span class="fd-badge fd-badge-warning">${days}d left</span>`;
      }
      return `
        <div class="d-flex align-items-center justify-content-between p-3 border-bottom" style="border-color:var(--fd-border-light)!important;transition:background 0.15s">
          <div class="d-flex align-items-center gap-2 min-w-0" style="flex:1">
            ${avatarHtml(task.assigneeId, "sm")}
            <div class="min-w-0" style="flex:1">
              <div class="fw-semibold text-truncate" style="font-size:0.8125rem;color:var(--fd-text-primary)">${task.title}</div>
              <div style="font-size:0.72rem;color:var(--fd-text-tertiary)">
                ${assignee ? assignee.name : "Unassigned"} · ${priorityBadge(task.priority)}
              </div>
            </div>
          </div>
          <div class="ms-2 text-end flex-shrink-0">${badge}</div>
        </div>`;
    })
    .join("");
}

function renderTeamMembers() {
  const grid = document.getElementById("team-members-grid");
  if (!grid) return;
  const { team, activeProject } = getLeaderContext();
  if (!team) {
    grid.innerHTML = '<div class="col-12 text-muted text-center py-3">No team assigned yet.</div>';
    return;
  }

  const tasks = activeProject
    ? FDState.getTasks((t) => String(t.projectId) === String(activeProject.id))
    : [];
  const memberIds = team.memberIds || (team.members ? team.members.map((m) => m.id) : []);

  if (!memberIds.length) {
    grid.innerHTML = '<div class="col-12 text-muted text-center py-3">No members in this team yet.</div>';
    return;
  }

  grid.innerHTML = memberIds
    .map((uid) => {
      const member = FDState.getUser(uid) || (team.members && team.members.find((m) => String(m.id) === String(uid)));
      if (!member) return "";
      const mTasks = tasks.filter((t) => String(t.assigneeId) === String(uid));
      const done = mTasks.filter((t) => t.status === "done").length;
      const total = mTasks.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const isLeader = String(uid) === String(team.leaderId);

      return `
        <div class="col-sm-6 col-lg-3">
          <div style="background:var(--fd-bg-primary);border:1px solid var(--fd-border);border-radius:var(--fd-radius);padding:1rem;height:100%;display:flex;flex-direction:column;justify-content:space-between">
            <div class="d-flex align-items-center gap-2 mb-2">
              ${avatarHtml(uid, "md")}
              <div class="min-w-0" style="flex:1">
                <div class="fw-bold text-truncate" style="font-size:0.875rem;color:var(--fd-text-primary)">${member.name}</div>
                <div style="font-size:0.72rem;color:var(--fd-text-tertiary)">
                  ${isLeader ? '<span class="fd-badge fd-badge-primary no-dot">Team Leader</span>' : '<span class="fd-badge fd-badge-muted no-dot">Member</span>'}
                </div>
              </div>
            </div>
            <div class="mt-2 pt-2 border-top" style="border-color:var(--fd-border)!important">
              <div class="d-flex justify-content-between mb-1" style="font-size:0.75rem">
                <span style="color:var(--fd-text-secondary)">Task Progress</span>
                <span class="fw-semibold" style="color:var(--fd-text-primary)">${done}/${total} (${pct}%)</span>
              </div>
              <div class="fd-progress fd-progress-sm">
                <div class="fd-progress-bar" style="width:${pct}%;background:${pct >= 80 ? "var(--fd-grad-success)" : "var(--fd-grad-primary)"}"></div>
              </div>
            </div>
          </div>
        </div>`;
    })
    .join("");
}

function renderRecentActivity() {
  const listEl = document.getElementById("dashboard-activity-list");
  if (!listEl) return;
  const logs = FDState.getActivityLog().slice(0, 8);
  const badgeEl = document.getElementById("activity-count-badge");
  if (badgeEl) badgeEl.textContent = `${logs.length} events`;

  if (!logs.length) {
    listEl.innerHTML = '<div class="text-muted text-center py-3">No recent team or project activity.</div>';
    return;
  }

  listEl.innerHTML = logs
    .map((log) => {
      const actor = log.user?.name || FDState.userName(log.userId);
      const time = FDState.relativeTime(log.timestamp);
      return `
        <div class="fd-activity-item">
          <div class="fd-activity-icon" style="background:var(--fd-accent-light);color:var(--fd-accent)">
            <i class="bi ${log.icon || "bi-activity"}"></i>
          </div>
          <div class="fd-activity-content">
            <div class="fd-activity-text">
              <strong>${actor}</strong> ${formatActivityText(log)}
            </div>
            <div class="fd-activity-time"><i class="bi bi-clock"></i> ${time}</div>
          </div>
        </div>`;
    })
    .join("");
}

function formatActivityText(log) {
  const title = log.entityTitle ? `<strong>"${truncate(log.entityTitle, 45)}"</strong>` : "";
  switch (log.action) {
    case "submitted_proposal":
      return `submitted a project proposal: ${title}`;
    case "approved_project":
      return `approved project proposal ${title}`;
    case "created_task":
      return `created task ${title}`;
    case "submitted_deliverable":
      return `uploaded deliverable ${title}`;
    case "completed_task":
      return `marked task ${title} as completed`;
    case "moved_task":
      return `updated board status for ${title}`;
    case "invited_member":
      return `invited ${title} to join the team`;
    case "milestone_completed":
      return `reached milestone: ${title}`;
    case "accepted_deliverable":
      return `accepted deliverable ${title}`;
    case "requested_revision":
      return `requested revision for ${title}`;
    default:
      return `${(log.action || "").replace(/_/g, " ")} ${title}`;
  }
}

function initCharts() {
  const { team, activeProject } = getLeaderContext();
  const pct = activeProject ? activeProject.progress || 0 : 0;

  const progressCtx = document.getElementById("chart-project-progress")?.getContext("2d");
  if (progressCtx) {
    if (doughnutChartInstance) doughnutChartInstance.destroy();
    doughnutChartInstance = new Chart(progressCtx, {
      type: "doughnut",
      data: {
        labels: ["Completed", "Remaining"],
        datasets: [
          {
            data: [pct, Math.max(0, 100 - pct)],
            backgroundColor: ["#6366f1", "rgba(99, 102, 241, 0.12)"],
            borderWidth: 0,
            hoverOffset: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "76%",
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.parsed}%` } },
        },
      },
    });
  }

  const workloadCtx = document.getElementById("chart-workload")?.getContext("2d");
  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];
  const tasks = activeProject
    ? FDState.getTasks((t) => String(t.projectId) === String(activeProject.id))
    : [];

  const names = memberIds.map((uid) => {
    const member = FDState.getUser(uid) || (team?.members && team.members.find((m) => String(m.id) === String(uid)));
    return member ? member.name : FDState.userName(uid);
  });
  const doneCounts = memberIds.map(
    (uid) => tasks.filter((t) => String(t.assigneeId) === String(uid) && t.status === "done").length,
  );
  const activeCounts = memberIds.map(
    (uid) => tasks.filter((t) => String(t.assigneeId) === String(uid) && t.status !== "done").length,
  );

  const legendEl = document.getElementById("workload-legend");
  if (legendEl) {
    legendEl.innerHTML = memberIds.length
      ? memberIds
          .map((uid, idx) => {
            const firstName = (names[idx] || "User").split(" ")[0];
            const total = doneCounts[idx] + activeCounts[idx];
            const roleLabel = team && String(uid) === String(team.leaderId) ? "Lead" : "Member";
            return `<div><span class="fw-bold" style="color:var(--fd-text-primary)">${firstName}:</span> ${total} Task${total === 1 ? "" : "s"} (${roleLabel})</div>`;
          })
          .join("")
      : '<div class="text-muted">No team members assigned</div>';
  }

  if (workloadCtx) {
    if (workloadChartInstance) workloadChartInstance.destroy();
    workloadChartInstance = new Chart(workloadCtx, {
      type: "bar",
      data: {
        labels: names,
        datasets: [
          {
            label: "Completed Tasks",
            data: doneCounts,
            backgroundColor: "#10b981",
            borderRadius: 4,
          },
          {
            label: "Active / Pending",
            data: activeCounts,
            backgroundColor: "#6366f1",
            borderRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          x: { grid: { display: false }, ticks: { font: { family: "Inter", size: 11 } } },
          y: { beginAtZero: true, suggestedMax: 3, ticks: { stepSize: 1 } },
        },
        plugins: {
          legend: { position: "bottom", labels: { boxWidth: 12, font: { family: "Inter", size: 11 } } },
        },
      },
    });
  }
}

function populateTaskModalSelects() {
  const { team, projects } = getLeaderContext();
  const projSelect = document.getElementById("task-project");
  if (projSelect) {
    projSelect.innerHTML = projects.length
      ? projects.map((p) => `<option value="${p.id}">${p.title}</option>`).join("")
      : '<option value="">No projects available</option>';
  }

  const assigneeSelect = document.getElementById("task-assignee");
  if (assigneeSelect) {
    const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];
    const options = memberIds
      .map((uid) => {
        const u = FDState.getUser(uid) || (team?.members && team.members.find((m) => String(m.id) === String(uid)));
        if (!u) return "";
        const roleTag = team && String(uid) === String(team.leaderId) ? "Leader" : "Member";
        return `<option value="${u.id}">${u.name} (${roleTag})</option>`;
      })
      .filter(Boolean);

    if (!options.length) {
      const current = FDState.getCurrentUser();
      options.push(`<option value="${current.id}">${current.name}</option>`);
    }
    assigneeSelect.innerHTML = options.join("");
  }
}

async function handleCreateTask(event) {
  event.preventDefault();
  const title = document.getElementById("task-title").value.trim();
  const description = document.getElementById("task-desc").value.trim();
  const projectId = document.getElementById("task-project").value;
  const assigneeId = document.getElementById("task-assignee").value;
  const priority = document.getElementById("task-priority").value;
  const column = document.getElementById("task-column").value;
  const dueDate = document.getElementById("task-due-date").value;
  const labelsRaw = document.getElementById("task-labels").value;

  if (!title) {
    FDToast.error("Title Required", "Please provide a title for the task.");
    return;
  }

  const statusMap = {
    backlog: "backlog",
    todo: "todo",
    progress: "in-progress",
    review: "review",
    done: "done",
  };
  const labels = labelsRaw ? labelsRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];

  try {
    await FDState.addTask({
      projectId,
      title,
      description,
      status: statusMap[column] || "todo",
      priority,
      assigneeId,
      dueDate: dueDate || null,
      labels,
      column,
    });
    await FDState.syncFromBackend();
    FDToast.success("Task Created", `"${title}" has been assigned successfully.`);
    FDModal.close("modal-create-task");
    document.getElementById("form-create-task").reset();
    renderAllLeaderDashboard();
  } catch (err) {
    FDToast.error("Creation Failed", err.message || "Could not create task.");
  }
}

function renderAllLeaderDashboard() {
  const now = new Date();
  const dateEl = document.getElementById("current-date-text");
  if (dateEl) {
    dateEl.textContent = now.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  }
  renderDashboardStats();
  renderActiveProjectCard();
  renderPendingProposalCard();
  renderUpcomingDeadlines();
  renderTeamMembers();
  renderRecentActivity();
  populateTaskModalSelects();
  initCharts();
}

document.addEventListener("DOMContentLoaded", renderAllLeaderDashboard);
document.addEventListener("fd:synced", renderAllLeaderDashboard);
