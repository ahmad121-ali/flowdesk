let sortableInstances = [];
function populateSelects() {
  const user = FDState.getCurrentUser();
  const isTeacher = user.role === "teacher" || user.role === "admin";
  const teams = FDState.getTeams();
  const projects = FDState.getProjects();
  let users = FDState.getUsers();
  if (!isTeacher) {
    const team =
      teams.find((t) => String(t.leaderId) === String(user.id)) ||
      teams.find((t) => (t.memberIds || []).some((id) => String(id) === String(user.id))) ||
      teams[0];
    if (team && (team.memberIds || []).length) {
      const ids = new Set(team.memberIds.map(String));
      const scoped = users.filter((u) => ids.has(String(u.id)));
      if (scoped.length) users = scoped;
    }
  }
  const a = document.getElementById("kanban-project-filter"),
    n = document.getElementById("task-create-project"),
    l = document.getElementById("task-detail-project");
  let d = '<option value="all">All Projects</option>',
    o = "";
  (projects.forEach((p) => {
    ((d += `<option value="${p.id}">${escapeHtml(p.title)}</option>`),
      (o += `<option value="${p.id}">${escapeHtml(p.title)}</option>`));
  }),
    a && (a.innerHTML = d),
    n && (n.innerHTML = o),
    l && (l.innerHTML = o));
  const s = document.getElementById("kanban-assignee-filter"),
    r = document.getElementById("task-create-assignee"),
    i = document.getElementById("task-detail-assignee");
  let c = '<option value="all">All Assignees</option>',
    u = '<option value="">Unassigned</option>';
  (users.forEach((m) => {
    ((c += `<option value="${m.id}">${escapeHtml(m.name)} (${m.role})</option>`),
      (u += `<option value="${m.id}">${escapeHtml(m.name)} (${m.role})</option>`));
  }),
    s && (s.innerHTML = c),
    r && (r.innerHTML = u),
    i && (i.innerHTML = u));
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
function renderBoard() {
  const e = document.getElementById("kanban-project-filter")?.value || "all",
    t = document.getElementById("kanban-assignee-filter")?.value || "all",
    a = document.getElementById("kanban-priority-filter")?.value || "all",
    n =
      document.getElementById("kanban-search")?.value.trim().toLowerCase() ||
      "",
    l = {
      backlog: document.getElementById("cards-backlog"),
      todo: document.getElementById("cards-todo"),
      progress: document.getElementById("cards-progress"),
      review: document.getElementById("cards-review"),
      done: document.getElementById("cards-done"),
    };
  (["backlog", "todo", "progress", "review", "done"].forEach((e) => {
    l[e] && (l[e].innerHTML = "");
  }),
    FDState.getTasks()
      .filter((l) => {
        if ("all" !== e && String(l.projectId) !== String(e)) return !1;
        if ("all" !== t && String(l.assigneeId) !== String(t)) return !1;
        if ("all" !== a && l.priority !== a) return !1;
        if (n) {
          const e = (l.title || "").toLowerCase().includes(n),
            t = (l.description || "").toLowerCase().includes(n),
            a = (l.labels || []).some((e) => e.toLowerCase().includes(n));
          if (!e && !t && !a) return !1;
        }
        return !0;
      })
      .forEach((e) => {
        let t = e.column;
        (t && l[t]) ||
          (t =
            "in-progress" === e.status
              ? "progress"
              : "done" === e.status
                ? "done"
                : "review" === e.status
                  ? "review"
                  : "todo" === e.status
                    ? "todo"
                    : "backlog");
        const a = FDState.getProject(e.projectId),
          n = a ? a.title : "General",
          d = isOverdue(e.dueDate) && "done" !== t,
          o = document.createElement("div");
        ((o.className = "fd-kanban-card"), (o.dataset.taskId = e.id));
        let s = "";
        e.labels &&
          e.labels.length &&
          (s =
            '<div class="fd-kanban-card-labels">' +
            e.labels
              .map(
                (e) =>
                  `<span class="fd-kanban-label-chip">${escapeHtml(e)}</span>`,
              )
              .join("") +
            "</div>");
        const r = e.dueDate ? formatDate(e.dueDate) : "No due date",
          i = d ? "fd-kanban-card-due overdue" : "fd-kanban-card-due";
        ((o.innerHTML = `\n          <div class="d-flex align-items-center justify-content-between mb-2">\n            ${priorityBadge(e.priority)}\n            <div style="font-size:0.7rem;color:var(--fd-text-tertiary)" title="Task ID">#${escapeHtml(e.id)}</div>\n          </div>\n          ${s}\n          <div class="fd-kanban-card-title">${escapeHtml(e.title)}</div>\n          <div style="font-size:0.72rem;color:var(--fd-text-tertiary);margin-bottom:0.6rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${escapeHtml(n)}">\n            <i class="bi bi-folder2 me-1"></i>${escapeHtml(n)}\n          </div>\n          <div class="fd-kanban-card-meta">\n            <div>\n              ${e.assigneeId ? avatarHtml(e.assigneeId, "sm") : '<div class="fd-avatar fd-avatar-sm" style="background:var(--fd-bg-tertiary);color:var(--fd-text-tertiary);border:1px dashed var(--fd-border)"><i class="bi bi-person"></i></div>'}\n            </div>\n            <div class="${i}" title="Due Date">\n              <i class="bi ${d ? "bi-exclamation-circle-fill" : "bi-calendar3"}"></i>\n              <span>${r}</span>\n            </div>\n          </div>\n        `),
          o.addEventListener("click", (t) => {
            o.classList.contains("sortable-drag") || openTaskDetailModal(e.id);
          }),
          l[t] && l[t].appendChild(o));
      }),
    updateColumnCounts(),
    initSortable());
}
function updateColumnCounts() {
  ["backlog", "todo", "progress", "review", "done"].forEach((e) => {
    const t = document.getElementById(`cards-${e}`),
      a = document.getElementById(`count-${e}`);
    if (t && a) {
      const e = t.querySelectorAll(".fd-kanban-card").length;
      a.textContent = e;
    }
  });
}
function initSortable() {
  (sortableInstances.forEach((e) => e.destroy()),
    (sortableInstances = []),
    document.querySelectorAll(".fd-kanban-cards").forEach((e) => {
      const t = Sortable.create(e, {
        group: "kanban",
        animation: 150,
        ghostClass: "sortable-ghost",
        dragClass: "sortable-drag",
        onEnd(e) {
          const t = e.item.dataset.taskId,
            a = e.to.dataset.column;
          t &&
            a &&
            (FDState.moveTask(t, a),
            FDToast.success("Task Moved", `Moved task to ${a.toUpperCase()}`),
            updateColumnCounts());
        },
      });
      sortableInstances.push(t);
    }));
}
function openCreateTaskModal(e = "backlog") {
  const t = document.getElementById("task-create-column");
  t && (t.value = e);
  const a = document.getElementById("task-create-title");
  a && (a.value = "");
  const n = document.getElementById("task-create-desc");
  n && (n.value = "");
  const l = document.getElementById("task-create-labels");
  l && (l.value = "");
  const d = document.getElementById("task-create-due");
  if (d) {
    const e = new Date();
    (e.setDate(e.getDate() + 7), (d.value = e.toISOString().split("T")[0]));
  }
  FDModal.open("modal-create-task");
}
function openTaskDetailModal(e) {
  const t = FDState.getTask(e);
  if (!t) return;
  ((document.getElementById("task-detail-id").value = t.id),
    (document.getElementById("task-detail-id-label").textContent =
      `Task ID: ${t.id}`),
    (document.getElementById("task-detail-title").value = t.title || ""),
    (document.getElementById("task-detail-desc").value = t.description || ""),
    (document.getElementById("task-detail-project").value =
      t.projectId || ""),
    (document.getElementById("task-detail-column").value =
      t.column ||
      ("in-progress" === t.status ? "progress" : t.status) ||
      "backlog"),
    (document.getElementById("task-detail-assignee").value =
      t.assigneeId || ""),
    (document.getElementById("task-detail-priority").value =
      t.priority || "medium"),
    (document.getElementById("task-detail-due").value = t.dueDate || ""),
    (document.getElementById("task-detail-labels").value = (
      t.labels || []
    ).join(", ")));
  const a = document.getElementById("task-detail-badges");
  (a && (a.innerHTML = priorityBadge(t.priority) + " " + statusBadge(t.status)),
    FDModal.open("modal-task-detail"));
}
document.addEventListener("DOMContentLoaded", () => {
  (populateSelects(),
    renderBoard(),
    [
      "kanban-project-filter",
      "kanban-assignee-filter",
      "kanban-priority-filter",
    ].forEach((e) => {
      document.getElementById(e)?.addEventListener("change", renderBoard);
    }),
    document
      .getElementById("kanban-search")
      ?.addEventListener("input", renderBoard),
    document
      .getElementById("btn-clear-filters")
      ?.addEventListener("click", () => {
        ((document.getElementById("kanban-project-filter").value = "all"),
          (document.getElementById("kanban-assignee-filter").value = "all"),
          (document.getElementById("kanban-priority-filter").value = "all"),
          (document.getElementById("kanban-search").value = ""),
          renderBoard(),
          FDToast.info("Filters Reset", "Showing all tasks"));
      }),
    document
      .getElementById("form-create-task")
      ?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const t = document.getElementById("task-create-title").value.trim();
        if (!t)
          return void FDToast.error(
            "Validation Error",
            "Task title is required",
          );
        const a = document.getElementById("task-create-project").value,
          n = document.getElementById("task-create-column").value,
          l = document.getElementById("task-create-assignee").value || null,
          d = document.getElementById("task-create-priority").value,
          o = document.getElementById("task-create-due").value || null,
          s = document.getElementById("task-create-labels").value,
          r = s
            ? s
                .split(",")
                .map((e) => e.trim())
                .filter(Boolean)
            : [];
        await FDState.addTask({
          title: t,
          description: document.getElementById("task-create-desc").value.trim(),
          projectId: a,
          column: n,
          status:
            {
              backlog: "backlog",
              todo: "todo",
              progress: "in-progress",
              review: "review",
              done: "done",
            }[n] || "todo",
          assigneeId: l,
          createdBy: FDState.getCurrentUser().id,
          priority: d,
          dueDate: o,
          labels: r,
        });
        await FDState.syncFromBackend();
        FDToast.success("Task Created", `Created "${t}"`);
        FDModal.close("modal-create-task");
        renderBoard();
      }),
    document
      .getElementById("form-edit-task")
      ?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const t = document.getElementById("task-detail-id").value;
        if (!t) return;
        const a = document.getElementById("task-detail-title").value.trim();
        if (!a)
          return void FDToast.error(
            "Validation Error",
            "Task title cannot be empty",
          );
        const n = document.getElementById("task-detail-column").value,
          l = document.getElementById("task-detail-labels").value,
          d = l
            ? l
                .split(",")
                .map((e) => e.trim())
                .filter(Boolean)
            : [];
        await FDState.updateTask(t, {
          title: a,
          description: document.getElementById("task-detail-desc").value.trim(),
          projectId: document.getElementById("task-detail-project").value,
          column: n,
          status:
            {
              backlog: "backlog",
              todo: "todo",
              progress: "in-progress",
              review: "review",
              done: "done",
            }[n] || "todo",
          assigneeId:
            document.getElementById("task-detail-assignee").value || null,
          priority: document.getElementById("task-detail-priority").value,
          dueDate: document.getElementById("task-detail-due").value || null,
          labels: d,
          completedAt: "done" === n ? new Date().toISOString() : null,
        });
        await FDState.syncFromBackend();
        FDToast.success("Task Updated", `Changes saved for "${a}"`);
        FDModal.close("modal-task-detail");
        renderBoard();
      }),
    document
      .getElementById("btn-delete-task")
      ?.addEventListener("click", () => {
        const e = document.getElementById("task-detail-id").value;
        if (!e) return;
        const t = FDState.getTask(e);
        FDConfirm.show(
          "Delete Task?",
          `Are you sure you want to permanently delete "${t?.title || "this task"}"? This action cannot be undone.`,
          async () => {
            await FDState.deleteTask(e);
            await FDState.syncFromBackend();
            FDToast.warning("Task Deleted", `"${t?.title}" was removed`);
            FDModal.close("modal-task-detail");
            renderBoard();
          },
          "danger",
        );
      }));
});
document.addEventListener("fd:synced", () => {
  populateSelects();
  renderBoard();
});
