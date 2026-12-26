function renderMemberDashboard() {
  const e = FDState.getCurrentUser(),
    t = FDState.getTasks((t) => String(t.assigneeId) === String(e.id)),
    teams = FDState.getTeams(),
    d =
      FDState.getTeam(e.teamId) ||
      teams.find((tm) => (tm.memberIds || []).some((id) => String(id) === String(e.id))) ||
      null,
    projects = FDState.getProjects(),
    s =
      FDState.getProject(e.projectId) ||
      (d ? projects.find((p) => String(p.teamId) === String(d.id)) : null) ||
      projects[0] ||
      null,
    i = t.filter((e) => "done" === e.status).length,
    a = t.filter(
      (e) =>
        "done" !== e.status && e.dueDate && new Date(e.dueDate) < new Date(),
    ).length;
  document.getElementById("member-stats").innerHTML =
    `\n      <div class="col-md-3 col-6"><div class="fd-stat-card"><div class="fd-stat-icon primary"><i class="bi bi-check2-square"></i></div><div class="fd-stat-value">${t.length}</div><div class="fd-stat-label">Total Tasks</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card success"><div class="fd-stat-icon success"><i class="bi bi-check-circle"></i></div><div class="fd-stat-value text-success-fd">${i}</div><div class="fd-stat-label">Completed</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card danger"><div class="fd-stat-icon danger"><i class="bi bi-exclamation-triangle"></i></div><div class="fd-stat-value text-danger-fd">${a}</div><div class="fd-stat-label">Overdue</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card violet"><div class="fd-stat-icon violet"><i class="bi bi-graph-up"></i></div><div class="fd-stat-value" style="color:var(--fd-violet)">${t.length ? Math.round((i / t.length) * 100) : 0}%</div><div class="fd-stat-label">Completion</div></div></div>\n    `;
  const n = document.getElementById("member-tasks-list");
  (0 === t.length
    ? (n.innerHTML =
        '<div class="fd-empty py-4"><i class="bi bi-check2-square text-muted" style="font-size:2rem"></i><div class="fd-empty-title">No Tasks</div><div class="fd-empty-desc">You have no tasks assigned.</div></div>')
    : (n.innerHTML = t
        .slice(0, 8)
        .map(
          (e) =>
            `\n        <div class="d-flex align-items-center justify-content-between p-2 mb-2 rounded border" style="background:var(--fd-bg-primary)">\n          <div style="flex:1;min-width:0">\n            <div style="font-weight:600;font-size:0.875rem;color:var(--fd-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.title}</div>\n            <div class="text-muted" style="font-size:0.75rem">Due ${formatDate(e.dueDate)} &middot; ${e.priority}</div>\n          </div>\n          <div class="d-flex align-items-center gap-1 ms-2">\n            ${priorityBadge(e.priority)}\n            ${statusBadge(e.status)}\n            ${"done" !== e.status ? `<button class="btn-fd-primary btn-sm py-0 px-2" style="font-size:0.7rem;line-height:1.6" onclick="toggleTaskDone('${e.id}')">Done</button>` : ""}\n          </div>\n        </div>`,
        )
        .join("")),
    (document.getElementById("member-project-info").innerHTML = s
      ? `\n      <div style="font-weight:700;font-size:1rem;color:var(--fd-text-primary);margin-bottom:0.5rem"><a href="../shared/project-details.html?id=${s.id}" style="color:inherit;text-decoration:none">${s.title}</a></div>\n      <div class="text-muted mb-2" style="font-size:0.8rem">${s.category || "General"} &middot; ${s.proposalStatus || s.status}</div>\n      <div class="fd-progress mb-2"><div class="fd-progress-bar" style="width:${s.progress || 0}%"></div></div>\n      <div style="font-size:0.8rem;color:var(--fd-text-tertiary)">${s.progress || 0}% complete</div>\n    `
      : '<div class="text-muted" style="font-size:0.875rem">No project assigned.</div>'),
    (document.getElementById("member-team-info").innerHTML = d
      ? `\n      <div style="font-weight:700;color:var(--fd-text-primary);margin-bottom:0.5rem">${d.name}</div>\n      <div class="text-muted mb-2" style="font-size:0.8rem">Leader: ${d.leader?.name || FDState.userName(d.leaderId)}</div>\n      <div class="fd-avatar-group">${(d.memberIds || []).map((id) => avatarHtml(id, "sm")).join("")}</div>\n    `
      : '<div class="text-muted" style="font-size:0.875rem">No team assigned.</div>'));
}
async function toggleTaskDone(e) {
  try {
    await FDState.updateTask(e, {
      status: "done",
      column: "done",
      completedAt: new Date().toISOString(),
    });
    await FDState.syncFromBackend();
    FDToast.success("Task Completed", "Task marked as done.");
    renderMemberDashboard();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not update task.");
  }
}
document.addEventListener("DOMContentLoaded", renderMemberDashboard);
document.addEventListener("fd:synced", renderMemberDashboard);
