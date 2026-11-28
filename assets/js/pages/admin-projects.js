
let currentProjectTab = "all",
  currentDrawerProjectId = null;
function populateFilterOptions() {
  const e = document.getElementById("proj-team-filter");
  if (e) {
    const t = FDState.getTeams();
    e.innerHTML =
      '<option value="all">All Teams</option>' +
      t.map((e) => `<option value="${e.id}">${e.name}</option>`).join("");
  }
  const t = document.getElementById("create-p-leader");
  if (t) {
    const e = FDState.getUsers((e) => "leader" === e.role);
    t.innerHTML = e
      .map((e) => {
        const t = FDState.getTeam(e.teamId);
        return `<option value="${e.id}">${e.name} (${t?.name || "No Team"})</option>`;
      })
      .join("");
  }
}
function updateTabBadges() {
  const e = FDState.getProjects(),
    t = {
      all: e.length,
      approved: e.filter(
        (e) => "approved" === e.status || "approved" === e.proposalStatus,
      ).length,
      pending: e.filter((e) => "pending" === e.proposalStatus).length,
      revision: e.filter((e) => "revision" === e.proposalStatus).length,
      rejected: e.filter((e) => "rejected" === e.proposalStatus).length,
      completed: e.filter((e) => "completed" === e.status).length,
      archived: e.filter((e) => "archived" === e.status).length,
    };
  Object.keys(t).forEach((e) => {
    const n = document.getElementById(`tab-badge-${e}`);
    n && (n.textContent = t[e]);
  });
}
function switchProjectTab(e) {
  ((currentProjectTab = e),
    document.querySelectorAll(".fd-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === e);
    }),
    renderProjectsTable());
}
function resetProjectFilters() {
  ((document.getElementById("proj-search-input").value = ""),
    (document.getElementById("proj-category-filter").value = "all"),
    (document.getElementById("proj-team-filter").value = "all"),
    switchProjectTab("all"));
}
function checkDuplicateTitle(e) {
  const t = document.getElementById("duplicate-warning-banner"),
    n = document.getElementById("duplicate-warning-text");
  if (!e || e.trim().length < 4)
    return (t.classList.add("d-none"), void t.classList.remove("d-flex"));
  const a = e
      .toLowerCase()
      .split(/\s+/)
      .filter((e) => e.length > 3),
    r = FDState.getProjects(),
    s = [];
  (r.forEach((e) => {
    const t = e.title
        .toLowerCase()
        .split(/\s+/)
        .filter((e) => e.length > 3),
      n = a.filter((e) => t.includes(e));
    n.length >= 1 && s.push(`"${e.title}" (matched: ${n.join(", ")})`);
  }),
    s.length > 0
      ? ((n.textContent = `Potential overlap detected with ${s.slice(0, 2).join(" and ")}. Please ensure this topic provides distinct academic scope.`),
        t.classList.remove("d-none"),
        t.classList.add("d-flex"))
      : (t.classList.add("d-none"), t.classList.remove("d-flex")));
}
function renderProjectsTable() {
  const e = document.getElementById("projects-table-body");
  if (!e) return;
  const t = (document.getElementById("proj-search-input")?.value || "")
      .toLowerCase()
      .trim(),
    n = document.getElementById("proj-category-filter")?.value || "all",
    a = document.getElementById("proj-team-filter")?.value || "all";
  let r = FDState.getProjects();
  ("all" !== currentProjectTab &&
    (r =
      "approved" === currentProjectTab
        ? r.filter(
            (e) => "approved" === e.status || "approved" === e.proposalStatus,
          )
        : "completed" === currentProjectTab
          ? r.filter((e) => "completed" === e.status)
          : "archived" === currentProjectTab
            ? r.filter((e) => "archived" === e.status)
            : r.filter((e) => e.proposalStatus === currentProjectTab)),
    "all" !== n && (r = r.filter((e) => e.category === n)),
    "all" !== a && (r = r.filter((e) => e.teamId === a)),
    t &&
      (r = r.filter((e) => {
        const n = FDState.userName(e.leaderId).toLowerCase(),
          a = (FDState.getTeam(e.teamId)?.name || "").toLowerCase(),
          r = (e.technologies || []).join(" ").toLowerCase();
        return (
          e.title.toLowerCase().includes(t) ||
          n.includes(t) ||
          a.includes(t) ||
          e.category.toLowerCase().includes(t) ||
          r.includes(t)
        );
      })),
    0 !== r.length
      ? (e.innerHTML = r
          .map((e) => {
            const t = FDState.getUser(e.leaderId),
              n = FDState.getTeam(e.teamId),
              a = e.progress || 0,
              r = "archived" === e.status;
            return `\n          <tr style="cursor:pointer" onclick="openProjectDrawer('${e.id}')">\n            <td>\n              <div style="font-weight:700;color:var(--fd-text-primary);font-size:0.9rem">${e.title}</div>\n              <div class="text-muted" style="font-size:0.75rem">${truncate(e.description, 60)}</div>\n            </td>\n            <td>\n              <span class="fd-badge fd-badge-info">${e.category}</span>\n            </td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.leaderId, "xs")}\n                <span style="font-size:0.85rem">${t?.name || "Unassigned"}</span>\n              </div>\n            </td>\n            <td>\n              <span class="fd-badge fd-badge-primary">${n?.name || "No Team"}</span>\n            </td>\n            <td>\n              ${statusBadge(e.status || e.proposalStatus)}\n            </td>\n            <td style="min-width:140px">\n              <div class="d-flex justify-content-between mb-1" style="font-size:0.75rem">\n                <span>Progress</span>\n                <span class="fw-bold">${a}%</span>\n              </div>\n              <div class="fd-progress">\n                <div class="fd-progress-bar" style="width:${a}%"></div>\n              </div>\n            </td>\n            <td style="font-size:0.8rem">\n              ${formatDate(e.dueDate)}\n            </td>\n            <td class="text-end" onclick="event.stopPropagation()">\n              <div class="d-flex align-items-center justify-content-end gap-1">\n                <button class="btn-fd-icon" onclick="openProjectDrawer('${e.id}')" title="View Details">\n                  <i class="bi bi-eye"></i>\n                </button>\n                <button class="btn-fd-icon" onclick="openEditModal('${e.id}')" title="Edit Parameters">\n                  <i class="bi bi-pencil"></i>\n                </button>\n                ${r ? `\n                  <button class="btn-fd-icon text-success" onclick="unarchiveProject('${e.id}')" title="Restore Project">\n                    <i class="bi bi-arrow-counterclockwise"></i>\n                  </button>\n                ` : `\n                  <button class="btn-fd-icon text-danger" onclick="archiveProject('${e.id}')" title="Archive Project">\n                    <i class="bi bi-archive"></i>\n                  </button>\n                `}\n              </div>\n            </td>\n          </tr>\n        `;
          })
          .join(""))
      : (e.innerHTML =
          '\n          <tr>\n            <td colspan="8">\n              <div class="fd-empty py-4">\n                <i class="bi bi-folder2-open text-muted" style="font-size:2rem"></i>\n                <div class="fd-empty-title">No projects match query</div>\n                <div class="fd-empty-desc">Try clearing filters or search terms.</div>\n              </div>\n            </td>\n          </tr>\n        '));
}
function openProjectDrawer(e) {
  const t = FDState.getProject(e);
  if (!t) return;
  currentDrawerProjectId = e;
  const n = FDState.getUser(t.leaderId),
    a = FDState.getTeam(t.teamId),
    r = a ? a.memberIds.map((e) => avatarHtml(e, "sm")).join("") : "",
    s = (t.technologies || [])
      .map((e) => `<span class="fd-badge fd-badge-muted">${e}</span>`)
      .join(" "),
    o = (t.milestones || [])
      .map(
        (e) =>
          `\n        <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.85rem">\n          <div class="d-flex align-items-center gap-2">\n            <i class="bi ${e.done ? "bi-check-circle-fill text-success" : "bi-circle text-muted"}"></i>\n            <span class="${e.done ? "text-decoration-line-through text-muted" : "fw-semibold"}">${e.title}</span>\n          </div>\n          <span class="text-muted" style="font-size:0.75rem">${formatDate(e.dueDate)}</span>\n        </div>\n      `,
      )
      .join("");
  ((document.getElementById("drawer-project-content").innerHTML =
    `\n        <div class="d-flex align-items-center justify-content-between mb-3">\n          <span class="fd-badge fd-badge-info">${t.category}</span>\n          ${statusBadge(t.status || t.proposalStatus)}\n        </div>\n\n        <h3 style="font-weight:800;color:var(--fd-text-primary);font-size:1.3rem;margin-bottom:0.5rem">\n          ${t.title}\n        </h3>\n\n        <p style="font-size:0.875rem;color:var(--fd-text-secondary);line-height:1.6;margin-bottom:1.25rem">\n          ${t.description}\n        </p>\n\n        \x3c!-- Progress Card --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div class="d-flex justify-content-between mb-2">\n            <span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary)">Overall Completion</span>\n            <span class="fw-bold">${t.progress || 0}%</span>\n          </div>\n          <div class="fd-progress fd-progress-md mb-2">\n            <div class="fd-progress-bar" style="width:${t.progress || 0}%"></div>\n          </div>\n          <div class="d-flex justify-content-between text-muted" style="font-size:0.75rem">\n            <span>Start: ${formatDate(t.startDate || "2024-09-15")}</span>\n            <span>Target Deadline: ${formatDate(t.dueDate || "2025-01-15")}</span>\n          </div>\n        </div>\n\n        \x3c!-- Team & Leader Card --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Assigned Cohort\n          </div>\n          <div class="d-flex align-items-center justify-content-between mb-2">\n            <div class="d-flex align-items-center gap-2">\n              ${avatarHtml(t.leaderId, "md")}\n              <div>\n                <div class="fw-bold" style="font-size:0.875rem">${n?.name || "Unassigned"}</div>\n                <div class="text-muted" style="font-size:0.75rem">Team Lead · ${n?.email || ""}</div>\n              </div>\n            </div>\n            <span class="fd-badge fd-badge-primary">${a?.name || "No Team"}</span>\n          </div>\n          <div class="d-flex align-items-center gap-2 pt-2 border-top">\n            <span style="font-size:0.75rem;color:var(--fd-text-tertiary)">Members:</span>\n            <div class="fd-avatar-group">${r || '<span class="text-muted">None</span>'}</div>\n          </div>\n        </div>\n\n        \x3c!-- Milestones Card --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Academic Milestones\n          </div>\n          ${o || '<div class="text-muted" style="font-size:0.85rem">No milestones recorded.</div>'}\n        </div>\n\n        \x3c!-- Technologies --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Technologies & Stack\n          </div>\n          <div class="d-flex flex-wrap gap-1">\n            ${s || '<span class="text-muted">None listed</span>'}\n          </div>\n        </div>\n      `),
    (document.getElementById("drawer-project-footer").innerHTML =
      `\n        <button class="btn-fd-secondary" onclick="closeProjectDrawer()">Close</button>\n        <div class="d-flex gap-2">\n          <button class="btn-fd-secondary" onclick="openEditModal('${t.id}')">\n            <i class="bi bi-pencil"></i> Edit\n          </button>\n          ${"archived" !== t.status ? `\n            <button class="btn-fd-danger" onclick="archiveProject('${t.id}')">\n              <i class="bi bi-archive"></i> Archive\n            </button>\n          ` : `\n            <button class="btn-fd-success" onclick="unarchiveProject('${t.id}')">\n              <i class="bi bi-arrow-counterclockwise"></i> Restore\n            </button>\n          `}\n        </div>\n      `));
  const d = document.getElementById("drawer-project-details");
  (d.classList.add("open"),
    d.querySelector(".fd-drawer").classList.add("open"));
}
function closeProjectDrawer() {
  const e = document.getElementById("drawer-project-details");
  (e.classList.remove("open"),
    e.querySelector(".fd-drawer").classList.remove("open"));
}
function handleCreateProjectSubmit(e) {
  e.preventDefault();
  const t = document.getElementById("create-p-title").value.trim(),
    n = document.getElementById("create-p-category").value,
    a = document.getElementById("create-p-leader").value,
    r = document.getElementById("create-p-desc").value.trim(),
    s = document.getElementById("create-p-tech").value,
    o = document.getElementById("create-p-due").value;
  if (!t || !r)
    return void FDToast.error(
      "Validation Error",
      "Title and description are required.",
    );
  const d = FDState.getUser(a),
    i = d?.teamId || ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1),
    c = s
      ? s
          .split(",")
          .map((e) => e.trim())
          .filter(Boolean)
      : ["JavaScript", "HTML"],
    l = {
      id: "p" + Date.now(),
      title: t,
      description: r,
      category: n,
      status: "approved",
      proposalStatus: "approved",
      leaderId: a,
      teamId: i,
      teacherId: FDState.getCurrentUser().id,
      technologies: c,
      objectives: [
        "Implement core system components",
        "Prepare final documentation and live showcase",
      ],
      startDate: new Date().toISOString().split("T")[0],
      dueDate: o || "2025-02-28",
      progress: 0,
      approvedAt: new Date().toISOString(),
      teacherFeedback: "Approved by Dr. Mitchell upon direct enrollment.",
      deliverables: [],
      milestones: [
        { title: "Project Kickoff & Setup", dueDate: "2024-11-15", done: !1 },
        { title: "Midterm Prototype Review", dueDate: "2024-12-15", done: !1 },
        { title: "Final Defense", dueDate: o || "2025-02-28", done: !1 },
      ],
    };
  (FDState.addProject(l),
    FDState.addActivityLog(
      FDState.getCurrentUser().id,
      "created_project",
      "project",
      l.id,
      l.title,
      "bi-folder-plus",
      "success",
    ),
    FDModal.close("modal-create-project"),
    FDToast.success("Project Created", `"${t}" has been successfully created.`),
    e.target.reset(),
    updateTabBadges(),
    renderProjectsTable());
}
function openEditModal(e) {
  const t = FDState.getProject(e);
  t &&
    ((document.getElementById("edit-p-id").value = t.id),
    (document.getElementById("edit-p-title").value = t.title),
    (document.getElementById("edit-p-category").value = t.category),
    (document.getElementById("edit-p-progress").value = t.progress || 0),
    (document.getElementById("edit-p-due").value = t.dueDate
      ? t.dueDate.split("T")[0]
      : ""),
    FDModal.open("modal-edit-project"));
}
function handleEditProjectSubmit(e) {
  e.preventDefault();
  const t = document.getElementById("edit-p-id").value,
    n = document.getElementById("edit-p-title").value.trim(),
    a = document.getElementById("edit-p-category").value,
    r = parseInt(document.getElementById("edit-p-progress").value, 10) || 0,
    s = document.getElementById("edit-p-due").value;
  (FDState.updateProject(t, {
    title: n,
    category: a,
    progress: r,
    dueDate: s || null,
  }),
    FDToast.success("Changes Saved", "Project details have been updated."),
    FDModal.close("modal-edit-project"),
    currentDrawerProjectId === t && openProjectDrawer(t),
    renderProjectsTable());
}
function archiveProject(e) {
  const t = FDState.getProject(e);
  t &&
    FDConfirm.show(
      "Archive Project",
      `Are you sure you want to archive "${t.title}"? It will be marked as archived.`,
      () => {
        (FDState.updateProject(e, { status: "archived" }),
          FDToast.warning("Project Archived", `"${t.title}" moved to archive.`),
          closeProjectDrawer(),
          updateTabBadges(),
          renderProjectsTable());
      },
      "danger",
    );
}
function unarchiveProject(e) {
  const t = FDState.getProject(e);
  t &&
    (FDState.updateProject(e, { status: "approved" }),
    FDToast.success(
      "Project Restored",
      `"${t.title}" restored to active status.`,
    ),
    closeProjectDrawer(),
    updateTabBadges(),
    renderProjectsTable());
}
function exportProjectsCSV() {
  const e = FDState.getProjects().map((e) => [
    e.id,
    e.title,
    e.category,
    FDState.userName(e.leaderId),
    FDState.getTeam(e.teamId)?.name || "N/A",
    e.status,
    (e.progress || 0) + "%",
    e.dueDate || "N/A",
  ]);
  exportToCSV(
    [
      "ID",
      "Title",
      "Category",
      "Leader",
      "Team",
      "Status",
      "Progress",
      "Due Date",
    ],
    e,
    "flowdesk-projects-registry.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (populateFilterOptions(), updateTabBadges(), renderProjectsTable());
});
