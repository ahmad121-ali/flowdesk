let selectedTaskIds = new Set();
function getFilteredTasks() {
  const e = (document.getElementById("filter-search")?.value || "")
      .toLowerCase()
      .trim(),
    t = document.getElementById("filter-assignee")?.value || "",
    s = document.getElementById("filter-priority")?.value || "",
    a = document.getElementById("filter-status")?.value || "",
    n = document.getElementById("filter-project")?.value || (FDState.getProjects()[0] && FDState.getProjects()[0].id);
  return FDState.getTasks((d) => {
    if ("all" !== n && d.projectId !== n) return !1;
    if (t && d.assigneeId !== t) return !1;
    if (s && d.priority !== s) return !1;
    if (a && d.status !== a) return !1;
    if (e) {
      const t = (d.title || "").toLowerCase().includes(e),
        s = (d.description || "").toLowerCase().includes(e),
        a = (d.labels || []).some((t) => t.toLowerCase().includes(e));
      if (!t && !s && !a) return !1;
    }
    return !0;
  });
}
function renderStats() {
  const e = FDState.getTasks((e) => ((FDState.getProjects()[0] && FDState.getProjects()[0].id) || 1) === e.projectId),
    t = e.filter((e) => "done" !== e.status),
    s = e.filter((e) => "in-progress" === e.status),
    a = e.filter((e) => "done" === e.status),
    n = e.filter(
      (e) => "done" !== e.status && e.dueDate && isOverdue(e.dueDate),
    );
  ((document.getElementById("stat-total-tasks").textContent = e.length),
    (document.getElementById("stat-open-tasks").textContent = t.length),
    (document.getElementById("stat-inprogress-tasks").textContent = s.length),
    (document.getElementById("stat-done-tasks").textContent = a.length),
    (document.getElementById("stat-overdue-tasks").textContent = n.length));
  const d = document.getElementById("stat-overdue-trend");
  0 === n.length
    ? ((d.className = "fd-stat-trend up"),
      (d.innerHTML = '<i class="bi bi-check-circle"></i> On schedule'))
    : ((d.className = "fd-stat-trend down"),
      (d.innerHTML = `<i class="bi bi-exclamation-triangle"></i> ${n.length} past due`));
}
function renderTasksTable() {
  const e = document.getElementById("tasks-table-body");
  if (!e) return;
  const t = getFilteredTasks();
  0 !== t.length
    ? (e.innerHTML = t
        .map((e) => {
          const t = "done" !== e.status && e.dueDate && isOverdue(e.dueDate),
            s = daysUntil(e.dueDate),
            a = FDState.getUser(e.assigneeId),
            n = selectedTaskIds.has(e.id),
            d = t ? 'style="background:rgba(239, 68, 68, 0.05)"' : "";
          let l = formatDate(e.dueDate);
          t
            ? (l = `<span style="color:var(--fd-error);font-weight:600"><i class="bi bi-clock-history"></i> ${formatDate(e.dueDate)} (Overdue)</span>`)
            : null !== s &&
              s <= 2 &&
              s >= 0 &&
              (l = `<span style="color:var(--fd-warning);font-weight:600">${formatDate(e.dueDate)} (${0 === s ? "Today" : "in " + s + "d"})</span>`);
          const o = (e.labels || [])
            .map(
              (e) => `<span class="fd-badge fd-badge-muted no-dot">${e}</span>`,
            )
            .join(" ");
          return `\n          <tr ${d} id="task-row-${e.id}">\n            <td>\n              <input type="checkbox" class="form-check-input task-checkbox" value="${e.id}" ${n ? "checked" : ""} onchange="toggleSelectTask('${e.id}', this.checked)">\n            </td>\n            <td>${priorityBadge(e.priority)}</td>\n            <td>\n              <div class="fw-semibold text-truncate" style="max-width:280px;color:var(--fd-text-primary)">\n                ${"done" === e.status ? `<s>${e.title}</s>` : e.title}\n              </div>\n              <div style="font-size:0.75rem;color:var(--fd-text-tertiary);line-height:1.4" class="text-truncate" style="max-width:280px">\n                ${truncate(e.description || "", 60)}\n              </div>\n            </td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.assigneeId, "xs")}\n                <span style="font-size:0.8125rem;color:var(--fd-text-primary)">${a ? a.name : "Unassigned"}</span>\n              </div>\n            </td>\n            <td>${statusBadge(e.status)}</td>\n            <td style="font-size:0.8125rem">${l}</td>\n            <td><div class="d-flex flex-wrap gap-1">${o || "—"}</div></td>\n            <td class="text-end">\n              <div class="d-flex align-items-center justify-content-end gap-1">\n                <button class="btn-fd-icon" style="width:28px;height:28px;font-size:0.8rem" onclick="toggleTaskQuickDone('${e.id}')" title="${"done" === e.status ? "Reopen Task" : "Mark as Done"}">\n                  <i class="bi ${"done" === e.status ? "bi-arrow-counterclockwise" : "bi-check2"}"></i>\n                </button>\n                <button class="btn-fd-icon" style="width:28px;height:28px;font-size:0.8rem" onclick="openEditTaskModal('${e.id}')" title="Edit Task">\n                  <i class="bi bi-pencil"></i>\n                </button>\n                <button class="btn-fd-icon text-danger-fd" style="width:28px;height:28px;font-size:0.8rem" onclick="confirmDeleteTask('${e.id}', '${e.title.replace(/'/g, "\\'")}')" title="Delete Task">\n                  <i class="bi bi-trash"></i>\n                </button>\n              </div>\n            </td>\n          </tr>\n        `;
        })
        .join(""))
    : (e.innerHTML =
        '\n          <tr>\n            <td colspan="8" class="text-center p-5 text-muted">\n              <i class="bi bi-inbox" style="font-size:2rem;color:var(--fd-text-tertiary)"></i>\n              <div class="mt-2 fw-semibold">No tasks matching your current filters</div>\n              <div style="font-size:0.8125rem">Try clearing filters or click "Create Task" to add a new task.</div>\n            </td>\n          </tr>\n        ');
}
function applyFilters() {
  renderTasksTable();
}
function resetFilters() {
  ((document.getElementById("filter-search").value = ""),
    (document.getElementById("filter-assignee").value = ""),
    (document.getElementById("filter-priority").value = ""),
    (document.getElementById("filter-status").value = ""),
    (document.getElementById("filter-project").value = ((FDState.getProjects()[0] && FDState.getProjects()[0].id) || 1)),
    renderTasksTable());
}
function toggleSelectTask(e, t) {
  (t ? selectedTaskIds.add(e) : selectedTaskIds.delete(e),
    updateBulkActionBar());
}
function toggleSelectAll(e) {
  const t = e.checked,
    s = getFilteredTasks();
  (t ? s.forEach((e) => selectedTaskIds.add(e.id)) : selectedTaskIds.clear(),
    document.querySelectorAll(".task-checkbox").forEach((e) => (e.checked = t)),
    updateBulkActionBar());
}
function deselectAllTasks() {
  selectedTaskIds.clear();
  const e = document.getElementById("check-all-tasks");
  (e && (e.checked = !1),
    document
      .querySelectorAll(".task-checkbox")
      .forEach((e) => (e.checked = !1)),
    updateBulkActionBar());
}
function updateBulkActionBar() {
  const e = document.getElementById("bulk-actions-bar"),
    t = document.getElementById("bulk-selected-count"),
    s = selectedTaskIds.size;
  s > 0
    ? ((e.style.display = "flex"), (t.textContent = s))
    : ((e.style.display = "none"),
      document.getElementById("bulk-assign-menu")?.classList.remove("open"));
}
function toggleBulkAssignDropdown() {
  const e = document.getElementById("bulk-assign-menu");
  e?.classList.toggle("open");
}
function bulkMarkDone() {
  0 !== selectedTaskIds.size &&
    (selectedTaskIds.forEach((e) => {
      FDState.updateTask(e, {
        status: "done",
        column: "done",
        completedAt: new Date().toISOString(),
      });
    }),
    FDToast.success(
      "Bulk Update",
      `Marked ${selectedTaskIds.size} tasks as completed.`,
    ),
    deselectAllTasks(),
    renderTasksTable(),
    renderStats());
}
function bulkAssign(e) {
  if (0 === selectedTaskIds.size) return;
  const t = FDState.getUser(e);
  (selectedTaskIds.forEach((t) => {
    FDState.updateTask(t, { assigneeId: e });
  }),
    FDToast.success(
      "Bulk Reassignment",
      `Reassigned ${selectedTaskIds.size} tasks to ${t.name}.`,
    ),
    deselectAllTasks(),
    renderTasksTable());
}
function bulkDelete() {
  0 !== selectedTaskIds.size &&
    FDConfirm.show(
      "Delete Tasks",
      `Are you sure you want to permanently delete ${selectedTaskIds.size} selected tasks?`,
      () => {
        (selectedTaskIds.forEach((e) => FDState.deleteTask(e)),
          FDToast.warning(
            "Tasks Deleted",
            `${selectedTaskIds.size} tasks removed.`,
          ),
          deselectAllTasks(),
          renderTasksTable(),
          renderStats());
      },
      "danger",
    );
}
function toggleTaskQuickDone(e) {
  const t = FDState.getTask(e);
  if (!t) return;
  const s = "done" === t.status ? "todo" : "done",
    a = "done" === t.status ? "todo" : "done";
  (FDState.updateTask(e, {
    status: s,
    column: a,
    completedAt: "done" === s ? new Date().toISOString() : null,
  }),
    "done" === s
      ? (FDState.addActivityLog(
          "u2",
          "completed_task",
          "task",
          e,
          t.title,
          "bi-check-circle",
          "success",
        ),
        FDToast.success("Task Completed", `"${t.title}" marked as complete.`))
      : FDToast.info("Task Reopened", `"${t.title}" reopened into To Do.`),
    renderTasksTable(),
    renderStats());
}
function handleCreateTask(e) {
  e.preventDefault();
  const t = document.getElementById("task-title").value.trim(),
    s = document.getElementById("task-desc").value.trim(),
    a = document.getElementById("task-project").value,
    n = document.getElementById("task-assignee").value,
    d = document.getElementById("task-priority").value,
    l = document.getElementById("task-column").value,
    o = document.getElementById("task-due-date").value,
    i = document.getElementById("task-labels").value;
  if (!t)
    return void FDToast.error("Title Required", "Please enter a task title.");
  const r = i ? i.split(/[, ]+/).filter(Boolean) : [],
    c = FDState.addTask({
      projectId: a,
      title: t,
      description: s,
      status:
        {
          backlog: "backlog",
          todo: "todo",
          progress: "in-progress",
          review: "review",
          done: "done",
        }[l] || "todo",
      priority: d,
      assigneeId: n,
      createdBy: "u2",
      dueDate: o,
      completedAt: "done" === l ? new Date().toISOString() : null,
      labels: r,
      column: l,
    });
  (FDState.addActivityLog(
    "u2",
    "created_task",
    "task",
    c.id,
    t,
    "bi-plus-circle",
    "primary",
  ),
    FDToast.success("Task Created", `"${t}" has been created.`),
    FDModal.close("modal-create-task"),
    document.getElementById("form-create-task").reset(),
    renderTasksTable(),
    renderStats());
}
function openEditTaskModal(e) {
  const t = FDState.getTask(e);
  t &&
    ((document.getElementById("edit-task-id").value = t.id),
    (document.getElementById("edit-task-title").value = t.title),
    (document.getElementById("edit-task-desc").value = t.description || ""),
    (document.getElementById("edit-task-assignee").value =
      t.assigneeId || "u2"),
    (document.getElementById("edit-task-priority").value =
      t.priority || "medium"),
    (document.getElementById("edit-task-status").value = t.status || "todo"),
    (document.getElementById("edit-task-due-date").value = t.dueDate || ""),
    (document.getElementById("edit-task-labels").value = (t.labels || []).join(
      ", ",
    )),
    FDModal.open("modal-edit-task"));
}
function handleUpdateTask(e) {
  e.preventDefault();
  const t = document.getElementById("edit-task-id").value,
    s = document.getElementById("edit-task-title").value.trim(),
    a = document.getElementById("edit-task-desc").value.trim(),
    n = document.getElementById("edit-task-assignee").value,
    d = document.getElementById("edit-task-priority").value,
    l = document.getElementById("edit-task-status").value,
    o = document.getElementById("edit-task-due-date").value,
    i = document.getElementById("edit-task-labels").value,
    r = i ? i.split(/[, ]+/).filter(Boolean) : [];
  (FDState.updateTask(t, {
    title: s,
    description: a,
    assigneeId: n,
    priority: d,
    status: l,
    column:
      {
        backlog: "backlog",
        todo: "todo",
        "in-progress": "progress",
        review: "review",
        done: "done",
      }[l] || l,
    dueDate: o,
    labels: r,
    completedAt: "done" === l ? new Date().toISOString() : null,
  }),
    FDToast.success("Task Updated", `Changes to "${s}" were saved.`),
    FDModal.close("modal-edit-task"),
    renderTasksTable(),
    renderStats());
}
function confirmDeleteTask(e, t) {
  FDConfirm.show(
    "Delete Task",
    `Are you sure you want to delete "${t}"? This cannot be undone.`,
    () => {
      (FDState.deleteTask(e),
        selectedTaskIds.delete(e),
        updateBulkActionBar(),
        FDToast.warning("Task Deleted", `"${t}" was removed.`),
        renderTasksTable(),
        renderStats());
    },
    "danger",
  );
}
function exportTasksCSV() {
  const e = getFilteredTasks().map((e) => [
    e.id,
    e.projectId,
    e.title,
    FDState.userName(e.assigneeId),
    e.priority,
    e.status,
    e.dueDate || "",
    e.completedAt || "",
    (e.labels || []).join(";"),
  ]);
  exportToCSV(
    [
      "ID",
      "Project",
      "Title",
      "Assignee",
      "Priority",
      "Status",
      "Due Date",
      "Completed Date",
      "Labels",
    ],
    e,
    "FlowDesk_Tasks_Export.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (renderTasksTable(), renderStats());
});
