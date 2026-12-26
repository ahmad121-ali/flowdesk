let selectedTaskIds = new Set();

function getLeaderProjectContext() {
  const user = FDState.getCurrentUser();
  const teams = FDState.getTeams();
  const team =
    teams.find((t) => String(t.leaderId) === String(user.id)) ||
    teams.find((t) => (t.memberIds || []).some((id) => String(id) === String(user.id))) ||
    teams[0] ||
    null;

  const allProjects = FDState.getProjects();
  const leaderProjects = allProjects.filter(
    (p) => String(p.leaderId) === String(user.id) || (team && String(p.teamId) === String(team.id)),
  );
  const projects = leaderProjects.length ? leaderProjects : allProjects;
  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];
  const members = memberIds
    .map((uid) => FDState.getUser(uid) || (team?.members && team.members.find((m) => String(m.id) === String(uid))))
    .filter(Boolean);

  return { user, team, projects, members };
}

function populateTaskFiltersAndModals() {
  const { user, team, projects, members } = getLeaderProjectContext();
  const people = members.length ? members : [user];

  const filterAssignee = document.getElementById("filter-assignee");
  if (filterAssignee) {
    const prev = filterAssignee.value || "";
    filterAssignee.innerHTML =
      '<option value="">All Assignees</option>' +
      people
        .map((m) => `<option value="${m.id}">${m.name}${team && String(m.id) === String(team.leaderId) ? " (Leader)" : ""}</option>`)
        .join("");
    filterAssignee.value = prev;
  }

  const filterProject = document.getElementById("filter-project");
  if (filterProject) {
    const prev = filterProject.value || "all";
    filterProject.innerHTML =
      '<option value="all">All Projects</option>' +
      projects.map((p) => `<option value="${p.id}">${p.title}</option>`).join("");
    filterProject.value = prev;
  }

  const bulkMenu = document.getElementById("bulk-assign-menu");
  if (bulkMenu) {
    bulkMenu.innerHTML = people
      .map(
        (m) =>
          `<a class="fd-dropdown-item" href="javascript:void(0)" onclick="bulkAssign('${m.id}')">${m.name}</a>`,
      )
      .join("");
  }

  const taskProject = document.getElementById("task-project");
  if (taskProject) {
    const prev = taskProject.value;
    taskProject.innerHTML = projects.length
      ? projects.map((p) => `<option value="${p.id}">${p.title}</option>`).join("")
      : '<option value="">No projects available</option>';
    if (prev && projects.some((p) => String(p.id) === String(prev))) taskProject.value = prev;
  }

  const assigneeOpts = people
    .map(
      (m) =>
        `<option value="${m.id}">${m.name} (${team && String(m.id) === String(team.leaderId) ? "Leader" : "Member"})</option>`,
    )
    .join("");
  const taskAssignee = document.getElementById("task-assignee");
  if (taskAssignee) taskAssignee.innerHTML = assigneeOpts;
  const editAssignee = document.getElementById("edit-task-assignee");
  if (editAssignee) editAssignee.innerHTML = assigneeOpts;
}

function getFilteredTasks() {
  const query = (document.getElementById("filter-search")?.value || "").toLowerCase().trim();
  const assignee = document.getElementById("filter-assignee")?.value || "";
  const priority = document.getElementById("filter-priority")?.value || "";
  const status = document.getElementById("filter-status")?.value || "";
  const projectFilter = document.getElementById("filter-project")?.value || "all";
  const { projects } = getLeaderProjectContext();
  const projectIds = new Set(projects.map((p) => String(p.id)));

  return FDState.getTasks((task) => {
    if (projectFilter !== "all") {
      if (String(task.projectId) !== String(projectFilter)) return false;
    } else if (projectIds.size && !projectIds.has(String(task.projectId))) {
      return false;
    }
    if (assignee && String(task.assigneeId) !== String(assignee)) return false;
    if (priority && task.priority !== priority) return false;
    if (status && task.status !== status) return false;
    if (query) {
      const titleMatch = (task.title || "").toLowerCase().includes(query);
      const descMatch = (task.description || "").toLowerCase().includes(query);
      const labelMatch = (task.labels || []).some((l) => l.toLowerCase().includes(query));
      if (!titleMatch && !descMatch && !labelMatch) return false;
    }
    return true;
  });
}

function renderStats() {
  const projectFilter = document.getElementById("filter-project")?.value || "all";
  const { projects } = getLeaderProjectContext();
  const projectIds = new Set(projects.map((p) => String(p.id)));
  const tasks = FDState.getTasks((t) =>
    projectFilter !== "all"
      ? String(t.projectId) === String(projectFilter)
      : !projectIds.size || projectIds.has(String(t.projectId)),
  );

  const open = tasks.filter((t) => t.status !== "done");
  const inProgress = tasks.filter((t) => t.status === "in-progress");
  const done = tasks.filter((t) => t.status === "done");
  const overdue = tasks.filter((t) => t.status !== "done" && t.dueDate && isOverdue(t.dueDate));

  document.getElementById("stat-total-tasks").textContent = tasks.length;
  document.getElementById("stat-open-tasks").textContent = open.length;
  document.getElementById("stat-inprogress-tasks").textContent = inProgress.length;
  document.getElementById("stat-done-tasks").textContent = done.length;
  document.getElementById("stat-overdue-tasks").textContent = overdue.length;

  const trendEl = document.getElementById("stat-overdue-trend");
  if (overdue.length === 0) {
    trendEl.className = "fd-stat-trend up";
    trendEl.innerHTML = '<i class="bi bi-check-circle"></i> On schedule';
  } else {
    trendEl.className = "fd-stat-trend down";
    trendEl.innerHTML = `<i class="bi bi-exclamation-triangle"></i> ${overdue.length} past due`;
  }
}

function renderTasksTable() {
  const tbody = document.getElementById("tasks-table-body");
  if (!tbody) return;
  const tasks = getFilteredTasks();

  if (!tasks.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" class="text-center p-5 text-muted">
          <i class="bi bi-inbox" style="font-size:2rem;color:var(--fd-text-tertiary)"></i>
          <div class="mt-2 fw-semibold">No tasks matching your current filters</div>
          <div style="font-size:0.8125rem">Try clearing filters or click "Create Task" to add a new task.</div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = tasks
    .map((task) => {
      const overdue = task.status !== "done" && task.dueDate && isOverdue(task.dueDate);
      const days = daysUntil(task.dueDate);
      const assignee = FDState.getUser(task.assigneeId);
      const isChecked = selectedTaskIds.has(String(task.id));
      const rowStyle = overdue ? 'style="background:rgba(239, 68, 68, 0.05)"' : "";

      let dueHtml = formatDate(task.dueDate);
      if (overdue) {
        dueHtml = `<span style="color:var(--fd-error);font-weight:600"><i class="bi bi-clock-history"></i> ${formatDate(task.dueDate)} (Overdue)</span>`;
      } else if (days !== null && days <= 2 && days >= 0) {
        dueHtml = `<span style="color:var(--fd-warning);font-weight:600">${formatDate(task.dueDate)} (${days === 0 ? "Today" : "in " + days + "d"})</span>`;
      }

      const labelsHtml = (task.labels || [])
        .map((l) => `<span class="fd-badge fd-badge-muted no-dot">${l}</span>`)
        .join(" ");

      return `
        <tr ${rowStyle} id="task-row-${task.id}">
          <td>
            <input type="checkbox" class="form-check-input task-checkbox" value="${task.id}" ${isChecked ? "checked" : ""} onchange="toggleSelectTask('${task.id}', this.checked)">
          </td>
          <td>${priorityBadge(task.priority)}</td>
          <td>
            <div class="fw-semibold text-truncate fd-task-title-cell" style="max-width:clamp(140px,18vw,240px);color:var(--fd-text-primary)">
              ${task.status === "done" ? `<s>${task.title}</s>` : task.title}
            </div>
            <div class="text-truncate fd-task-desc-cell" style="font-size:0.75rem;color:var(--fd-text-tertiary);max-width:clamp(140px,18vw,240px)">
              ${truncate(task.description || "", 55)}
            </div>
          </td>
          <td>
            <div class="d-flex align-items-center gap-1 text-nowrap">
              ${avatarHtml(task.assigneeId, "xs")}
              <span class="text-truncate" style="max-width:110px;font-size:0.8rem;color:var(--fd-text-primary)">${assignee ? assignee.name : "Unassigned"}</span>
            </div>
          </td>
          <td>${statusBadge(task.status)}</td>
          <td style="font-size:0.78rem;white-space:nowrap">${dueHtml}</td>
          <td class="d-none d-xxl-table-cell"><div class="d-flex flex-wrap gap-1">${labelsHtml || "—"}</div></td>
          <td class="text-end">
            <div class="d-flex align-items-center justify-content-end gap-1">
              <button class="btn-fd-icon" style="width:28px;height:28px;font-size:0.8rem" onclick="toggleTaskQuickDone('${task.id}')" title="${task.status === "done" ? "Reopen Task" : "Mark as Done"}">
                <i class="bi ${task.status === "done" ? "bi-arrow-counterclockwise" : "bi-check2"}"></i>
              </button>
              <button class="btn-fd-icon" style="width:28px;height:28px;font-size:0.8rem" onclick="openEditTaskModal('${task.id}')" title="Edit Task">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn-fd-icon text-danger-fd" style="width:28px;height:28px;font-size:0.8rem" onclick="confirmDeleteTask('${task.id}', '${(task.title || "").replace(/'/g, "\\'")}')" title="Delete Task">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          </td>
        </tr>`;
    })
    .join("");
}

function applyFilters() {
  renderTasksTable();
  renderStats();
}

function resetFilters() {
  document.getElementById("filter-search").value = "";
  document.getElementById("filter-assignee").value = "";
  document.getElementById("filter-priority").value = "";
  document.getElementById("filter-status").value = "";
  document.getElementById("filter-project").value = "all";
  applyFilters();
}

function toggleSelectTask(id, checked) {
  const key = String(id);
  if (checked) selectedTaskIds.add(key);
  else selectedTaskIds.delete(key);
  updateBulkActionBar();
}

function toggleSelectAll(checkbox) {
  const checked = checkbox.checked;
  const tasks = getFilteredTasks();
  if (checked) tasks.forEach((t) => selectedTaskIds.add(String(t.id)));
  else selectedTaskIds.clear();
  document.querySelectorAll(".task-checkbox").forEach((el) => (el.checked = checked));
  updateBulkActionBar();
}

function deselectAllTasks() {
  selectedTaskIds.clear();
  const checkAll = document.getElementById("check-all-tasks");
  if (checkAll) checkAll.checked = false;
  document.querySelectorAll(".task-checkbox").forEach((el) => (el.checked = false));
  updateBulkActionBar();
}

function updateBulkActionBar() {
  const bar = document.getElementById("bulk-actions-bar");
  const countEl = document.getElementById("bulk-selected-count");
  const count = selectedTaskIds.size;
  if (count > 0) {
    bar.style.display = "flex";
    countEl.textContent = count;
  } else {
    bar.style.display = "none";
    document.getElementById("bulk-assign-menu")?.classList.remove("open");
  }
}

function toggleBulkAssignDropdown() {
  document.getElementById("bulk-assign-menu")?.classList.toggle("open");
}

async function bulkMarkDone() {
  if (selectedTaskIds.size === 0) return;
  try {
    const ids = [...selectedTaskIds];
    await Promise.all(
      ids.map((id) =>
        FDState.updateTask(id, {
          status: "done",
          column: "done",
          completedAt: new Date().toISOString(),
        }),
      ),
    );
    await FDState.syncFromBackend();
    FDToast.success("Bulk Update", `Marked ${ids.length} tasks as completed.`);
    deselectAllTasks();
    renderAllLeaderTasks();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not update selected tasks.");
  }
}

async function bulkAssign(userId) {
  if (selectedTaskIds.size === 0) return;
  const user = FDState.getUser(userId);
  try {
    const ids = [...selectedTaskIds];
    await Promise.all(ids.map((id) => FDState.updateTask(id, { assigneeId: userId, assignee_id: userId })));
    await FDState.syncFromBackend();
    FDToast.success("Bulk Reassignment", `Reassigned ${ids.length} tasks to ${user?.name || "Assignee"}.`);
    deselectAllTasks();
    renderAllLeaderTasks();
  } catch (err) {
    FDToast.error("Reassign Failed", err.message || "Could not reassign selected tasks.");
  }
}

function bulkDelete() {
  if (selectedTaskIds.size === 0) return;
  const count = selectedTaskIds.size;
  FDConfirm.show(
    "Delete Tasks",
    `Are you sure you want to permanently delete ${count} selected tasks?`,
    async () => {
      try {
        await Promise.all([...selectedTaskIds].map((id) => FDState.deleteTask(id)));
        await FDState.syncFromBackend();
        FDToast.warning("Tasks Deleted", `${count} tasks removed.`);
        deselectAllTasks();
        renderAllLeaderTasks();
      } catch (err) {
        FDToast.error("Delete Failed", err.message || "Could not delete selected tasks.");
      }
    },
    "danger",
  );
}

async function toggleTaskQuickDone(id) {
  const task = FDState.getTask(id);
  if (!task) return;
  const nextStatus = task.status === "done" ? "todo" : "done";
  try {
    await FDState.updateTask(id, {
      status: nextStatus,
      column: nextStatus,
      completedAt: nextStatus === "done" ? new Date().toISOString() : null,
    });
    await FDState.syncFromBackend();
    if (nextStatus === "done") {
      FDToast.success("Task Completed", `"${task.title}" marked as complete.`);
    } else {
      FDToast.info("Task Reopened", `"${task.title}" reopened into To Do.`);
    }
    renderAllLeaderTasks();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not update task status.");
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
    FDToast.error("Title Required", "Please enter a task title.");
    return;
  }

  const statusMap = {
    backlog: "backlog",
    todo: "todo",
    progress: "in-progress",
    review: "review",
    done: "done",
  };
  const labels = labelsRaw ? labelsRaw.split(/[, ]+/).filter(Boolean) : [];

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
    FDToast.success("Task Created", `"${title}" has been created.`);
    FDModal.close("modal-create-task");
    document.getElementById("form-create-task").reset();
    renderAllLeaderTasks();
  } catch (err) {
    FDToast.error("Creation Failed", err.message || "Could not create task.");
  }
}

function openEditTaskModal(id) {
  const task = FDState.getTask(id);
  if (!task) return;
  document.getElementById("edit-task-id").value = task.id;
  document.getElementById("edit-task-title").value = task.title || "";
  document.getElementById("edit-task-desc").value = task.description || "";
  document.getElementById("edit-task-assignee").value = task.assigneeId || FDState.getCurrentUser().id;
  document.getElementById("edit-task-priority").value = task.priority || "medium";
  document.getElementById("edit-task-status").value = task.status || "todo";
  document.getElementById("edit-task-due-date").value = task.dueDate ? task.dueDate.split("T")[0] : "";
  document.getElementById("edit-task-labels").value = (task.labels || []).join(", ");
  FDModal.open("modal-edit-task");
}

async function handleUpdateTask(event) {
  event.preventDefault();
  const id = document.getElementById("edit-task-id").value;
  const title = document.getElementById("edit-task-title").value.trim();
  const description = document.getElementById("edit-task-desc").value.trim();
  const assigneeId = document.getElementById("edit-task-assignee").value;
  const priority = document.getElementById("edit-task-priority").value;
  const status = document.getElementById("edit-task-status").value;
  const dueDate = document.getElementById("edit-task-due-date").value;
  const labelsRaw = document.getElementById("edit-task-labels").value;

  const colMap = {
    backlog: "backlog",
    todo: "todo",
    "in-progress": "progress",
    review: "review",
    done: "done",
  };
  const labels = labelsRaw ? labelsRaw.split(/[, ]+/).filter(Boolean) : [];

  try {
    await FDState.updateTask(id, {
      title,
      description,
      assigneeId,
      assignee_id: assigneeId,
      priority,
      status,
      column: colMap[status] || status,
      dueDate: dueDate || null,
      labels,
      completedAt: status === "done" ? new Date().toISOString() : null,
    });
    await FDState.syncFromBackend();
    FDToast.success("Task Updated", `Changes to "${title}" were saved.`);
    FDModal.close("modal-edit-task");
    renderAllLeaderTasks();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not update task.");
  }
}

function confirmDeleteTask(id, title) {
  FDConfirm.show(
    "Delete Task",
    `Are you sure you want to delete "${title}"? This cannot be undone.`,
    async () => {
      try {
        await FDState.deleteTask(id);
        await FDState.syncFromBackend();
        selectedTaskIds.delete(String(id));
        updateBulkActionBar();
        FDToast.warning("Task Deleted", `"${title}" was removed.`);
        renderAllLeaderTasks();
      } catch (err) {
        FDToast.error("Delete Failed", err.message || "Could not delete task.");
      }
    },
    "danger",
  );
}

function exportTasksCSV() {
  const rows = getFilteredTasks().map((t) => [
    t.id,
    t.projectId,
    t.title,
    FDState.userName(t.assigneeId),
    t.priority,
    t.status,
    t.dueDate || "",
    t.completedAt || "",
    (t.labels || []).join(";"),
  ]);
  exportToCSV(
    ["ID", "Project", "Title", "Assignee", "Priority", "Status", "Due Date", "Completed Date", "Labels"],
    rows,
    "FlowDesk_Tasks_Export.csv",
  );
}

function renderAllLeaderTasks() {
  populateTaskFiltersAndModals();
  renderTasksTable();
  renderStats();
}

document.addEventListener("DOMContentLoaded", renderAllLeaderTasks);
document.addEventListener("fd:synced", renderAllLeaderTasks);
