function resetTaskFilters() {
  ((document.getElementById("task-search").value = ""),
    (document.getElementById("task-status-filter").value = "all"),
    (document.getElementById("task-priority-filter").value = "all"),
    renderMyTasks());
}
function renderMyTasks() {
  const e = FDState.getCurrentUser(),
    t = (document.getElementById("task-search")?.value || "").toLowerCase(),
    s = document.getElementById("task-status-filter")?.value || "all",
    a = document.getElementById("task-priority-filter")?.value || "all";
  let d = FDState.getTasks((t) => String(t.assigneeId) === String(e.id));
  ("all" !== s && (d = d.filter((e) => e.status === s)),
    "all" !== a && (d = d.filter((e) => e.priority === a)),
    t &&
      (d = d.filter(
        (e) =>
          e.title.toLowerCase().includes(t) ||
          (e.description || "").toLowerCase().includes(t),
      )));
  const i = FDState.getTasks((t) => String(t.assigneeId) === String(e.id)),
    n = i.filter((e) => "done" === e.status).length,
    l = i.filter(
      (e) =>
        "done" !== e.status && e.dueDate && new Date(e.dueDate) < new Date(),
    ).length,
    r = i.filter((e) => "in-progress" === e.status).length;
  document.getElementById("my-task-stats").innerHTML =
    `\n      <div class="col-md-3 col-6"><div class="fd-stat-card"><div class="fd-stat-value">${i.length}</div><div class="fd-stat-label">Total Assigned</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card success"><div class="fd-stat-value text-success-fd">${n}</div><div class="fd-stat-label">Completed</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card violet"><div class="fd-stat-value" style="color:var(--fd-violet)">${r}</div><div class="fd-stat-label">In Progress</div></div></div>\n      <div class="col-md-3 col-6"><div class="fd-stat-card danger"><div class="fd-stat-value text-danger-fd">${l}</div><div class="fd-stat-label">Overdue</div></div></div>\n    `;
  const o = document.getElementById("my-tasks-list");
  if (0 === d.length)
    return void (o.innerHTML =
      '<div class="fd-empty py-4"><i class="bi bi-check2-all text-muted" style="font-size:2rem"></i><div class="fd-empty-title">No Tasks Found</div><div class="fd-empty-desc">No tasks match your current filters.</div></div>');
  const od = (e) =>
    "done" !== e.status && e.dueDate && new Date(e.dueDate) < new Date();
  o.innerHTML = d
    .map((e) => {
      const t = FDState.getProject(e.projectId);
      return `\n        <div class="d-flex align-items-center gap-3 p-3 mb-2 rounded border ${od(e) ? "border-danger" : ""}" style="background:var(--fd-bg-primary)">\n          <div style="flex:1;min-width:0">\n            <div class="d-flex align-items-center gap-2 flex-wrap mb-1">\n              <div style="font-weight:700;color:var(--fd-text-primary);font-size:0.9rem">${e.title}</div>\n              ${od(e) ? '<span class="fd-badge fd-badge-danger" style="font-size:0.65rem"><i class="bi bi-exclamation-triangle"></i> Overdue</span>' : ""}\n            </div>\n            <div class="text-muted" style="font-size:0.8rem">Project: ${t?.title || "N/A"} &middot; Due: ${formatDate(e.dueDate)}</div>\n          </div>\n          <div class="d-flex gap-2 align-items-center flex-wrap">\n            ${priorityBadge(e.priority)}\n            ${statusBadge(e.status)}\n            ${"done" !== e.status ? `<button class="btn-fd-primary btn-sm py-1 px-2" style="font-size:0.75rem" onclick="toggleTaskDone('${e.id}')"><i class="bi bi-check2"></i> Mark Done</button>` : `<button class="btn-fd-ghost btn-sm py-1 px-2" style="font-size:0.75rem" onclick="reopenTask('${e.id}')"><i class="bi bi-arrow-counterclockwise"></i> Reopen</button>`}\n          </div>\n        </div>`;
    })
    .join("");
}
async function toggleTaskDone(e) {
  try {
    await FDState.updateTask(e, {
      status: "done",
      column: "done",
      completedAt: new Date().toISOString(),
    });
    await FDState.syncFromBackend();
    FDToast.success("Task Completed", "Great job! Task marked as done.");
    renderMyTasks();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not update task.");
  }
}
async function reopenTask(e) {
  try {
    await FDState.updateTask(e, {
      status: "in-progress",
      column: "progress",
      completedAt: null,
    });
    await FDState.syncFromBackend();
    FDToast.info("Task Reopened", "Task marked back in-progress.");
    renderMyTasks();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not reopen task.");
  }
}
document.addEventListener("DOMContentLoaded", renderMyTasks);
document.addEventListener("fd:synced", renderMyTasks);
