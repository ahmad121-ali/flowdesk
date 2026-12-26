let chartDist = null;
let chartTimeline = null;
let chartDecisions = null;
let chartTeam = null;
let currentRange = "semester";
let activeAnalyticsData = null;

async function setTimeframe(range, btn) {
  currentRange = range;
  document.querySelectorAll("[data-range]").forEach((el) => {
    el.classList.remove("btn-primary", "active");
    el.classList.add("btn-outline-secondary");
  });
  btn.classList.remove("btn-outline-secondary");
  btn.classList.add("btn-primary", "active");

  if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
    try {
      activeAnalyticsData = await FDApi.analytics.getAll({ range });
      FDState.setAnalytics(activeAnalyticsData);
    } catch (err) {
      console.warn("Analytics timeframe fetch failed:", err);
    }
  }
  FDToast.info("Timeframe Updated", `Analytics recalculated for ${btn.textContent.trim()}.`);
  initAllCharts(range);
}

function renderStats() {
  const stats = FDState.getStats();
  const projects = FDState.getProjects();
  const tasks = FDState.getTasks();

  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / projects.length)
    : 0;

  // Calculate average approval turnaround from real timestamps
  const reviewedProjects = projects.filter(
    (p) => (p.submittedAt || p.createdAt) && (p.approvedAt || p.rejectedAt || p.revisionRequestedAt),
  );
  let turnaroundText = "—";
  if (reviewedProjects.length) {
    const avgDays =
      reviewedProjects.reduce((sum, p) => {
        const start = new Date(p.submittedAt || p.createdAt);
        const end = new Date(p.approvedAt || p.rejectedAt || p.revisionRequestedAt);
        return sum + Math.max(0, (end - start) / 86400000);
      }, 0) / reviewedProjects.length;
    turnaroundText = `${avgDays.toFixed(1)}d`;
  }

  // Calculate on-time delivery rate from real tasks with dueDate
  const doneWithDue = tasks.filter((t) => t.status === "done" && t.dueDate);
  let onTimeRate = 0;
  if (doneWithDue.length) {
    const onTimeCount = doneWithDue.filter((t) => {
      const doneDate = new Date(t.completedAt || t.updatedAt || Date.now());
      return doneDate <= new Date(t.dueDate);
    }).length;
    onTimeRate = Math.round((onTimeCount / doneWithDue.length) * 100);
  } else if (tasks.length) {
    onTimeRate = Math.round(((tasks.length - stats.overdueTasks) / tasks.length) * 100);
  }

  document.getElementById("stat-comp-rate").textContent = `${avgProgress}%`;
  document.getElementById("stat-turnaround").textContent = turnaroundText;
  document.getElementById("stat-tasks-done").textContent = stats.doneTasks;
  document.getElementById("stat-ontime-rate").textContent = `${onTimeRate}%`;
}

function initAllCharts(range = currentRange) {
  const projects = FDState.getProjects();
  const approved = projects.filter((p) => p.proposalStatus === "approved").length;
  const pending = projects.filter((p) => p.proposalStatus === "pending").length;
  const revision = projects.filter((p) => p.proposalStatus === "revision").length;
  const rejected = projects.filter((p) => p.proposalStatus === "rejected").length;

  document.getElementById("val-approved").textContent = approved;
  document.getElementById("val-pending").textContent = pending;
  document.getElementById("val-revision").textContent = revision;
  document.getElementById("val-rejected").textContent = rejected;

  const distCanvas = document.getElementById("chart-status-dist");
  if (distCanvas) {
    if (chartDist) chartDist.destroy();
    chartDist = new Chart(distCanvas, {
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
        plugins: { legend: { display: false } },
        cutout: "70%",
      },
    });
  }

  const analytics = activeAnalyticsData || FDState.getAnalytics();

  // Task Completion Over Time (from backend /api/analytics)
  const timelineData = analytics?.tasksTimeline || { labels: [], data: [] };
  const timelineTotal = (timelineData.data || []).length
    ? timelineData.data[timelineData.data.length - 1]
    : FDState.getStats().doneTasks;
  const timelineNote = document.getElementById("timeline-summary-note");
  if (timelineNote) {
    timelineNote.textContent = `${timelineTotal} completed task${timelineTotal === 1 ? "" : "s"} (${range})`;
  }

  const timelineCanvas = document.getElementById("chart-tasks-timeline");
  if (timelineCanvas) {
    if (chartTimeline) chartTimeline.destroy();
    chartTimeline = new Chart(timelineCanvas, {
      type: "line",
      data: {
        labels: timelineData.labels || [],
        datasets: [
          {
            label: "Tasks Closed",
            data: timelineData.data || [],
            borderColor: "#6366f1",
            backgroundColor: "rgba(99,102,241,0.12)",
            fill: true,
            tension: 0.35,
            pointBackgroundColor: "#6366f1",
            pointRadius: 4,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 1 } },
        },
      },
    });
  }

  // Teacher Approval Decisions (from backend /api/analytics)
  const decisions = analytics?.approvalDecisions || {
    labels: [],
    approved: [],
    revision: [],
    rejected: [],
  };
  const totalDecided = approved + revision + rejected;
  const acceptanceRate = totalDecided ? Math.round((approved / totalDecided) * 100) : 0;
  const accEl = document.getElementById("decisions-acceptance-rate");
  if (accEl) {
    accEl.textContent = `${acceptanceRate}% Overall Acceptance`;
  }

  const decisionsCanvas = document.getElementById("chart-approval-decisions");
  if (decisionsCanvas) {
    if (chartDecisions) chartDecisions.destroy();
    chartDecisions = new Chart(decisionsCanvas, {
      type: "bar",
      data: {
        labels: decisions.labels || [],
        datasets: [
          {
            label: "Approved",
            data: decisions.approved || [],
            backgroundColor: "#10b981",
            borderRadius: 4,
          },
          {
            label: "Revisions",
            data: decisions.revision || [],
            backgroundColor: "#8b5cf6",
            borderRadius: 4,
          },
          {
            label: "Rejected",
            data: decisions.rejected || [],
            backgroundColor: "#ef4444",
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
            labels: { boxWidth: 10, font: { size: 11 } },
          },
        },
        scales: {
          x: { grid: { display: false } },
          y: { beginAtZero: true, ticks: { stepSize: 1 } },
        },
      },
    });
  }

  // Cohort Team Performance Comparison (from backend /api/analytics or live teams)
  const teamPerf =
    analytics?.teamPerformance ||
    FDState.getTeams().map((t) => {
      const p = FDState.getProject(t.activeProjectId);
      return { name: t.name, progress: p ? p.progress || 0 : 0 };
    });

  const sortedTeams = [...teamPerf].sort((a, b) => (b.progress || 0) - (a.progress || 0));
  const topTeam = sortedTeams[0];
  const topTeamNoteEl = document.getElementById("top-team-note");
  const topTeamScoreEl = document.getElementById("top-team-score");
  if (topTeamNoteEl && topTeamScoreEl) {
    if (topTeam) {
      topTeamNoteEl.textContent = `${topTeam.name} leads in sprint milestone completion`;
      topTeamScoreEl.textContent = `Top Performer: ${topTeam.progress || 0}%`;
    } else {
      topTeamNoteEl.textContent = "No team milestone data available yet";
      topTeamScoreEl.textContent = "Top Performer: 0%";
    }
  }

  const teamCanvas = document.getElementById("chart-team-performance");
  if (teamCanvas) {
    if (chartTeam) chartTeam.destroy();
    const palette = ["#6366f1", "#10b981", "#f59e0b", "#06b6d4", "#8b5cf6", "#94a3b8"];
    chartTeam = new Chart(teamCanvas, {
      type: "bar",
      data: {
        labels: teamPerf.map((t) => t.name),
        datasets: [
          {
            label: "Milestone Progress (%)",
            data: teamPerf.map((t) => t.progress || 0),
            backgroundColor: teamPerf.map((_, i) => palette[i % palette.length]),
            borderRadius: 4,
          },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { max: 100, beginAtZero: true, ticks: { callback: (v) => v + "%" } },
          y: { grid: { display: false } },
        },
      },
    });
  }
}

function renderOverdueTable() {
  const tbody = document.getElementById("overdue-table-body");
  if (!tbody) return;
  const overdueTasks = FDState.getTasks().filter((t) => t.status !== "done" && isOverdue(t.dueDate));
  document.getElementById("overdue-count-badge").textContent = `${overdueTasks.length} Overdue`;

  if (!overdueTasks.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7">
          <div class="fd-empty py-4">
            <i class="bi bi-check-circle-fill text-success" style="font-size:2rem"></i>
            <div class="fd-empty-title">All Tasks On Track</div>
            <div class="fd-empty-desc">No tasks are currently overdue.</div>
          </div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = overdueTasks
    .map((task) => {
      const proj = FDState.getProject(task.projectId);
      const assignee = FDState.getUser(task.assigneeId);
      const daysOverdue = Math.abs(daysUntil(task.dueDate) || 1);
      return `
        <tr>
          <td>
            <div class="fw-bold" style="color:var(--fd-text-primary);font-size:0.875rem">${task.title}</div>
            <div class="text-muted" style="font-size:0.75rem">${truncate(task.description, 50)}</div>
          </td>
          <td>
            <span class="fd-badge fd-badge-primary">${proj ? proj.title : "General"}</span>
          </td>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${avatarHtml(task.assigneeId, "xs")}
              <span style="font-size:0.85rem">${assignee?.name || "Unassigned"}</span>
            </div>
          </td>
          <td>${priorityBadge(task.priority)}</td>
          <td style="font-size:0.85rem">${formatDate(task.dueDate)}</td>
          <td>
            <span class="badge bg-danger-subtle text-danger fw-bold px-2 py-1">
              <i class="bi bi-exclamation-circle-fill me-1"></i> ${daysOverdue}d overdue
            </span>
          </td>
          <td class="text-end">
            <button class="btn-fd-secondary btn-sm py-1 px-2" onclick="sendReminder('${task.id}', '${task.assigneeId || ""}')">
              <i class="bi bi-bell-fill text-warning"></i> Ping
            </button>
          </td>
        </tr>`;
    })
    .join("");
}

async function sendReminder(taskId, userId) {
  if (!userId) {
    FDToast.warning("No Assignee", "This task has no assigned student to notify.");
    return;
  }
  const user = FDState.getUser(userId);
  try {
    if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
      await FDApi.notifications.sendReminder({ user_id: userId, task_id: taskId });
    }
    FDToast.success("Reminder Sent", `Notification ping dispatched to ${user?.name || "Assignee"}.`);
  } catch (err) {
    FDToast.error("Reminder Failed", err.message || "Could not send reminder notification.");
  }
}

function renderCategoryTable() {
  const tbody = document.getElementById("category-table-body");
  if (!tbody) return;

  const analytics = activeAnalyticsData || FDState.getAnalytics();
  const projects = FDState.getProjects();
  let rows = analytics?.categoryStats || [];

  if (!rows.length && projects.length) {
    const categories = [...new Set(projects.map((p) => p.category).filter(Boolean))];
    rows = categories.map((cat) => {
      const group = projects.filter((p) => p.category === cat);
      const count = group.length;
      const avgProgress = count
        ? Math.round(group.reduce((s, p) => s + (p.progress || 0), 0) / count)
        : 0;
      const approvedCount = group.filter((p) => p.proposalStatus === "approved").length;
      const completedCount = group.filter((p) => p.status === "completed").length;
      return {
        category: cat,
        count,
        avgProgress,
        approvalRate: count ? Math.round((approvedCount / count) * 100) : 0,
        completionRate: count ? Math.round((completedCount / count) * 100) : 0,
      };
    });
  }

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted py-4">No project category data yet.</td></tr>';
    return;
  }

  tbody.innerHTML = rows
    .map(
      (cat) => `
      <tr>
        <td><span class="fd-badge fd-badge-info">${cat.category}</span></td>
        <td class="fw-semibold">${cat.count}</td>
        <td style="min-width:160px">
          <div class="d-flex justify-content-between mb-1" style="font-size:0.75rem">
            <span>Cohort Avg</span>
            <span class="fw-bold">${cat.avgProgress}%</span>
          </div>
          <div class="fd-progress">
            <div class="fd-progress-bar" style="width:${cat.avgProgress}%"></div>
          </div>
        </td>
        <td>
          <span class="badge ${cat.approvalRate >= 70 ? "bg-success-subtle text-success" : "bg-warning-subtle text-warning"} fw-bold">
            ${cat.approvalRate}%
          </span>
        </td>
        <td>
          <span class="text-muted fw-semibold">${cat.completionRate}% finalized</span>
        </td>
      </tr>`,
    )
    .join("");
}

function exportAnalyticsReport() {
  const rows = FDState.getProjects().map((p) => [
    p.category,
    p.title,
    p.proposalStatus,
    `${p.progress || 0}%`,
    p.leader?.name || FDState.userName(p.leaderId),
    p.dueDate || "N/A",
  ]);
  exportToCSV(
    ["Category", "Title", "Proposal Status", "Progress", "Leader", "Due Date"],
    rows,
    "flowdesk-academic-analytics.csv",
  );
}

function renderAllAnalytics() {
  activeAnalyticsData = FDState.getAnalytics();
  renderStats();
  initAllCharts(currentRange);
  renderOverdueTable();
  renderCategoryTable();
}

document.addEventListener("DOMContentLoaded", renderAllAnalytics);
document.addEventListener("fd:synced", renderAllAnalytics);
