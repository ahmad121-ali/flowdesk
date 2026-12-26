function exportReport(t) {
  if ("projects" === t) {
    const t = FDState.getProjects();
    exportToCSV(
      [
        "ID",
        "Title",
        "Category",
        "Status",
        "Proposal Status",
        "Progress",
        "Leader",
        "Team",
        "Start Date",
        "Due Date",
      ],
      t.map((t) => [
        t.id,
        t.title,
        t.category,
        t.status,
        t.proposalStatus,
        t.progress + "%",
        FDState.userName(t.leaderId),
        FDState.getTeam(t.teamId)?.name || "N/A",
        t.startDate || "",
        t.dueDate || "",
      ]),
      "flowdesk-projects-report.csv",
    );
  } else if ("tasks" === t) {
    const t = FDState.getTasks();
    exportToCSV(
      [
        "ID",
        "Title",
        "Status",
        "Priority",
        "Assignee",
        "Project",
        "Due Date",
        "Labels",
      ],
      t.map((t) => [
        t.id,
        t.title,
        t.status,
        t.priority,
        FDState.userName(t.assigneeId),
        FDState.getProject(t.projectId)?.title || "N/A",
        t.dueDate || "",
        (t.labels || []).join("; "),
      ]),
      "flowdesk-tasks-report.csv",
    );
  } else if ("users" === t) {
    const t = FDState.getUsers();
    exportToCSV(
      ["ID", "Name", "Email", "Role", "Department", "Team", "Status", "Joined"],
      t.map((t) => [
        t.id,
        t.name,
        t.email,
        t.role,
        t.department || "CS",
        FDState.getTeam(t.teamId)?.name || "Unassigned",
        t.status,
        t.joined,
      ]),
      "flowdesk-users-report.csv",
    );
  } else if ("teams" === t) {
    const t = FDState.getTeams();
    exportToCSV(
      [
        "ID",
        "Name",
        "Leader",
        "Members",
        "Capacity",
        "Active Project",
        "Status",
        "Created",
      ],
      t.map((t) => [
        t.id,
        t.name,
        FDState.userName(t.leaderId),
        t.memberIds.length,
        t.capacity,
        FDState.getProject(t.activeProjectId)?.title || "None",
        t.status,
        t.createdAt,
      ]),
      "flowdesk-teams-report.csv",
    );
  }
}
function renderReportsSummary() {
  const t = FDState.getStats();
  const container = document.getElementById("report-summary");
  if (!container) return;
  container.innerHTML =
    `\n    <div class="col-6"><div class="fd-stat-card p-3"><div class="fd-stat-value">${t.totalProjects}</div><div class="fd-stat-label">Total Projects</div></div></div>\n    <div class="col-6"><div class="fd-stat-card success p-3"><div class="fd-stat-value text-success-fd">${t.approved}</div><div class="fd-stat-label">Approved</div></div></div>\n    <div class="col-6"><div class="fd-stat-card p-3"><div class="fd-stat-value">${t.totalTasks}</div><div class="fd-stat-label">Total Tasks</div></div></div>\n    <div class="col-6"><div class="fd-stat-card danger p-3"><div class="fd-stat-value text-danger-fd">${t.overdueTasks}</div><div class="fd-stat-label">Overdue Tasks</div></div></div>\n    <div class="col-6"><div class="fd-stat-card p-3"><div class="fd-stat-value">${t.totalUsers}</div><div class="fd-stat-label">Total Users</div></div></div>\n    <div class="col-6"><div class="fd-stat-card success p-3"><div class="fd-stat-value text-success-fd">${t.doneTasks}</div><div class="fd-stat-label">Completed Tasks</div></div></div>\n  `;
}
document.addEventListener("DOMContentLoaded", renderReportsSummary);
document.addEventListener("fd:synced", renderReportsSummary);
