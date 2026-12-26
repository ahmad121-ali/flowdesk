let currentProjectTab = "all";
let currentDrawerProjectId = null;

function populateFilterOptions() {
  const teamSelect = document.getElementById("proj-team-filter");
  if (teamSelect) {
    const selected = teamSelect.value || "all";
    const teams = FDState.getTeams();
    teamSelect.innerHTML =
      '<option value="all">All Teams</option>' +
      teams.map((t) => `<option value="${t.id}">${t.name}</option>`).join("");
    teamSelect.value = selected;
  }

  const leaderSelect = document.getElementById("create-p-leader");
  if (leaderSelect) {
    const leaders = FDState.getUsers((u) => u.role === "leader");
    if (!leaders.length) {
      leaderSelect.innerHTML = '<option value="">No team leaders available</option>';
    } else {
      leaderSelect.innerHTML = leaders
        .map((u) => {
          const team = FDState.getTeam(u.teamId);
          return `<option value="${u.id}">${u.name} (${team?.name || "No Team"})</option>`;
        })
        .join("");
    }
  }
}

function updateTabBadges() {
  const projects = FDState.getProjects();
  const counts = {
    all: projects.length,
    approved: projects.filter((p) => p.status === "approved" || p.proposalStatus === "approved").length,
    pending: projects.filter((p) => p.proposalStatus === "pending").length,
    revision: projects.filter((p) => p.proposalStatus === "revision").length,
    rejected: projects.filter((p) => p.proposalStatus === "rejected").length,
    completed: projects.filter((p) => p.status === "completed").length,
    archived: projects.filter((p) => p.status === "archived").length,
  };
  Object.keys(counts).forEach((key) => {
    const el = document.getElementById(`tab-badge-${key}`);
    if (el) el.textContent = counts[key];
  });
}

function switchProjectTab(tab) {
  currentProjectTab = tab;
  document.querySelectorAll(".fd-tab").forEach((el) => {
    el.classList.toggle("active", el.dataset.tab === tab);
  });
  renderProjectsTable();
}

function resetProjectFilters() {
  document.getElementById("proj-search-input").value = "";
  document.getElementById("proj-category-filter").value = "all";
  document.getElementById("proj-team-filter").value = "all";
  switchProjectTab("all");
}

function checkDuplicateTitle(title) {
  const banner = document.getElementById("duplicate-warning-banner");
  const textEl = document.getElementById("duplicate-warning-text");
  if (!title || title.trim().length < 4) {
    banner.classList.add("d-none");
    banner.classList.remove("d-flex");
    return;
  }
  const words = title.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const matches = [];
  FDState.getProjects().forEach((proj) => {
    const pWords = (proj.title || "").toLowerCase().split(/\s+/).filter((w) => w.length > 3);
    const shared = words.filter((w) => pWords.includes(w));
    if (shared.length >= 1) {
      matches.push(`"${proj.title}" (matched: ${shared.join(", ")})`);
    }
  });
  if (matches.length > 0) {
    textEl.textContent = `Potential overlap detected with ${matches.slice(0, 2).join(" and ")}. Please ensure this topic provides distinct academic scope.`;
    banner.classList.remove("d-none");
    banner.classList.add("d-flex");
  } else {
    banner.classList.add("d-none");
    banner.classList.remove("d-flex");
  }
}

function renderProjectsTable() {
  const tbody = document.getElementById("projects-table-body");
  if (!tbody) return;

  const query = (document.getElementById("proj-search-input")?.value || "").toLowerCase().trim();
  const category = document.getElementById("proj-category-filter")?.value || "all";
  const teamId = document.getElementById("proj-team-filter")?.value || "all";
  let list = FDState.getProjects();

  if (currentProjectTab !== "all") {
    list =
      currentProjectTab === "approved"
        ? list.filter((p) => p.status === "approved" || p.proposalStatus === "approved")
        : currentProjectTab === "completed"
          ? list.filter((p) => p.status === "completed")
          : currentProjectTab === "archived"
            ? list.filter((p) => p.status === "archived")
            : list.filter((p) => p.proposalStatus === currentProjectTab);
  }
  if (category !== "all") {
    list = list.filter((p) => p.category === category);
  }
  if (teamId !== "all") {
    list = list.filter((p) => String(p.teamId) === String(teamId));
  }
  if (query) {
    list = list.filter((p) => {
      const leaderName = (p.leader?.name || FDState.userName(p.leaderId)).toLowerCase();
      const teamName = (p.team?.name || FDState.getTeam(p.teamId)?.name || "").toLowerCase();
      const tech = (p.technologies || []).join(" ").toLowerCase();
      return (
        (p.title || "").toLowerCase().includes(query) ||
        leaderName.includes(query) ||
        teamName.includes(query) ||
        (p.category || "").toLowerCase().includes(query) ||
        tech.includes(query)
      );
    });
  }

  if (!list.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="fd-empty py-4">
            <i class="bi bi-folder2-open text-muted" style="font-size:2rem"></i>
            <div class="fd-empty-title">No projects match query</div>
            <div class="fd-empty-desc">Try clearing filters or search terms.</div>
          </div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((proj) => {
      const leader = proj.leader || FDState.getUser(proj.leaderId);
      const team = proj.team || FDState.getTeam(proj.teamId);
      const progress = proj.progress || 0;
      const isArchived = proj.status === "archived";
      return `
        <tr style="cursor:pointer" onclick="openProjectDrawer('${proj.id}')">
          <td style="max-width:125px">
            <div class="text-truncate" style="max-width:120px;font-weight:700;color:var(--fd-text-primary);font-size:0.82rem" title="${proj.title}">${proj.title}</div>
            <div class="text-muted text-truncate" style="max-width:120px;font-size:0.72rem" title="${proj.description || ""}">${truncate(proj.description, 24)}</div>
          </td>
          <td>
            <span class="fd-badge fd-badge-info" title="${proj.category || "General"}" style="white-space:nowrap">${truncate(proj.category || "General", 11)}</span>
          </td>
          <td style="white-space:nowrap">
            <div class="d-flex align-items-center gap-1">
              ${avatarHtml(proj.leaderId, "xs")}
              <span style="font-size:0.76rem" title="${leader?.name || "Unassigned"}">${truncate(leader?.name || "Unassigned", 10)}</span>
            </div>
          </td>
          <td>
            <span class="fd-badge fd-badge-primary" title="${team?.name || "No Team"}" style="white-space:nowrap">${truncate(team?.name || "No Team", 10)}</span>
          </td>
          <td style="white-space:nowrap">${statusBadge(proj.status || proj.proposalStatus)}</td>
          <td style="min-width:75px">
            <div class="d-flex align-items-center justify-content-between gap-1 mb-1" style="font-size:0.72rem">
              <span>Prog.</span>
              <span class="fw-bold">${progress}%</span>
            </div>
            <div class="fd-progress">
              <div class="fd-progress-bar" style="width:${progress}%"></div>
            </div>
          </td>
          <td style="font-size:0.74rem;white-space:nowrap">${formatDate(proj.dueDate)}</td>
          <td class="text-end" onclick="event.stopPropagation()">
            <div class="d-flex align-items-center justify-content-end gap-1">
              <button class="btn-fd-icon" onclick="openProjectDrawer('${proj.id}')" title="View Details">
                <i class="bi bi-eye"></i>
              </button>
              <button class="btn-fd-icon" onclick="openEditModal('${proj.id}')" title="Edit Parameters">
                <i class="bi bi-pencil"></i>
              </button>
              ${
                isArchived
                  ? `<button class="btn-fd-icon text-success" onclick="unarchiveProject('${proj.id}')" title="Restore Project"><i class="bi bi-arrow-counterclockwise"></i></button>`
                  : `<button class="btn-fd-icon text-danger" onclick="archiveProject('${proj.id}')" title="Archive Project"><i class="bi bi-archive"></i></button>`
              }
            </div>
          </td>
        </tr>`;
    })
    .join("");
}

function openProjectDrawer(projectId) {
  const proj = FDState.getProject(projectId);
  if (!proj) return;
  currentDrawerProjectId = proj.id;

  const leader = proj.leader || FDState.getUser(proj.leaderId);
  const team = FDState.getTeam(proj.teamId) || proj.team;
  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];
  const membersHtml = memberIds
    .map((m) => avatarHtml(typeof m === "object" && m !== null ? m.id : m, "sm"))
    .join("");
  const techHtml = (proj.technologies || [])
    .map((t) => `<span class="fd-badge fd-badge-muted">${t}</span>`)
    .join(" ");
  const milestonesHtml = (proj.milestones || [])
    .map(
      (m) => `
      <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.85rem">
        <div class="d-flex align-items-center gap-2">
          <i class="bi ${m.done ? "bi-check-circle-fill text-success" : "bi-circle text-muted"}"></i>
          <span class="${m.done ? "text-decoration-line-through text-muted" : "fw-semibold"}">${m.title}</span>
        </div>
        <span class="text-muted" style="font-size:0.75rem">${formatDate(m.dueDate)}</span>
      </div>`,
    )
    .join("");

  document.getElementById("drawer-project-content").innerHTML = `
    <div class="d-flex align-items-center justify-content-between mb-3">
      <span class="fd-badge fd-badge-info">${proj.category || "General"}</span>
      ${statusBadge(proj.status || proj.proposalStatus)}
    </div>
    <h3 style="font-weight:800;color:var(--fd-text-primary);font-size:1.3rem;margin-bottom:0.5rem">${proj.title}</h3>
    <p style="font-size:0.875rem;color:var(--fd-text-secondary);line-height:1.6;margin-bottom:1.25rem">${proj.description || "No description provided."}</p>
    <div class="fd-card p-3 mb-3">
      <div class="d-flex justify-content-between mb-2">
        <span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary)">Overall Completion</span>
        <span class="fw-bold">${proj.progress || 0}%</span>
      </div>
      <div class="fd-progress fd-progress-md mb-2">
        <div class="fd-progress-bar" style="width:${proj.progress || 0}%"></div>
      </div>
      <div class="d-flex justify-content-between text-muted" style="font-size:0.75rem">
        <span>Start: ${proj.startDate ? formatDate(proj.startDate) : "Not started"}</span>
        <span>Target Deadline: ${proj.dueDate ? formatDate(proj.dueDate) : "TBD"}</span>
      </div>
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Assigned Cohort
      </div>
      <div class="d-flex align-items-center justify-content-between mb-2">
        <div class="d-flex align-items-center gap-2">
          ${avatarHtml(proj.leaderId, "md")}
          <div>
            <div class="fw-bold" style="font-size:0.875rem">${leader?.name || "Unassigned"}</div>
            <div class="text-muted" style="font-size:0.75rem">Team Lead · ${leader?.email || ""}</div>
          </div>
        </div>
        <span class="fd-badge fd-badge-primary">${team?.name || "No Team"}</span>
      </div>
      <div class="d-flex align-items-center gap-2 pt-2 border-top">
        <span style="font-size:0.75rem;color:var(--fd-text-tertiary)">Members:</span>
        <div class="fd-avatar-group">${membersHtml || '<span class="text-muted">None</span>'}</div>
      </div>
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Academic Milestones
      </div>
      ${milestonesHtml || '<div class="text-muted" style="font-size:0.85rem">No milestones recorded.</div>'}
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Technologies & Stack
      </div>
      <div class="d-flex flex-wrap gap-1">
        ${techHtml || '<span class="text-muted">None listed</span>'}
      </div>
    </div>`;

  document.getElementById("drawer-project-footer").innerHTML = `
    <button class="btn-fd-secondary" onclick="closeProjectDrawer()">Close</button>
    <div class="d-flex gap-2">
      <button class="btn-fd-secondary" onclick="openEditModal('${proj.id}')">
        <i class="bi bi-pencil"></i> Edit
      </button>
      ${
        proj.status !== "archived"
          ? `<button class="btn-fd-danger" onclick="archiveProject('${proj.id}')"><i class="bi bi-archive"></i> Archive</button>`
          : `<button class="btn-fd-success" onclick="unarchiveProject('${proj.id}')"><i class="bi bi-arrow-counterclockwise"></i> Restore</button>`
      }
    </div>`;

  const drawerOverlay = document.getElementById("drawer-project-details");
  drawerOverlay.classList.add("open");
  drawerOverlay.querySelector(".fd-drawer").classList.add("open");
}

function closeProjectDrawer() {
  const drawerOverlay = document.getElementById("drawer-project-details");
  if (!drawerOverlay) return;
  drawerOverlay.classList.remove("open");
  drawerOverlay.querySelector(".fd-drawer").classList.remove("open");
}

async function handleCreateProjectSubmit(event) {
  event.preventDefault();
  const title = document.getElementById("create-p-title").value.trim();
  const category = document.getElementById("create-p-category").value;
  const leaderId = document.getElementById("create-p-leader").value;
  const description = document.getElementById("create-p-desc").value.trim();
  const techRaw = document.getElementById("create-p-tech").value;
  const dueDate = document.getElementById("create-p-due").value;

  if (!title || !description) {
    FDToast.error("Validation Error", "Title and description are required.");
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
    renderAllProjects();
  } catch (err) {
    FDToast.error("Creation Failed", err.message || "Could not create project.");
  }
}

function openEditModal(projectId) {
  const proj = FDState.getProject(projectId);
  if (!proj) return;
  document.getElementById("edit-p-id").value = proj.id;
  document.getElementById("edit-p-title").value = proj.title || "";
  document.getElementById("edit-p-category").value = proj.category || "Web Development";
  document.getElementById("edit-p-progress").value = proj.progress || 0;
  document.getElementById("edit-p-due").value = proj.dueDate ? proj.dueDate.split("T")[0] : "";
  FDModal.open("modal-edit-project");
}

async function handleEditProjectSubmit(event) {
  event.preventDefault();
  const id = document.getElementById("edit-p-id").value;
  const title = document.getElementById("edit-p-title").value.trim();
  const category = document.getElementById("edit-p-category").value;
  const progress = parseInt(document.getElementById("edit-p-progress").value, 10) || 0;
  const dueDate = document.getElementById("edit-p-due").value;

  try {
    await FDState.updateProject(id, {
      title,
      category,
      progress,
      dueDate: dueDate || null,
    });
    await FDState.syncFromBackend();
    FDToast.success("Changes Saved", "Project details have been updated.");
    FDModal.close("modal-edit-project");
    if (String(currentDrawerProjectId) === String(id)) {
      openProjectDrawer(id);
    }
    renderAllProjects();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not update project.");
  }
}

function archiveProject(projectId) {
  const proj = FDState.getProject(projectId);
  if (!proj) return;
  FDConfirm.show(
    "Archive Project",
    `Are you sure you want to archive "${proj.title}"? It will be marked as archived.`,
    async () => {
      try {
        await FDState.updateProject(projectId, { status: "archived" });
        await FDState.syncFromBackend();
        FDToast.warning("Project Archived", `"${proj.title}" moved to archive.`);
        closeProjectDrawer();
        renderAllProjects();
      } catch (err) {
        FDToast.error("Action Failed", err.message || "Could not archive project.");
      }
    },
    "danger",
  );
}

async function unarchiveProject(projectId) {
  const proj = FDState.getProject(projectId);
  if (!proj) return;
  try {
    await FDState.updateProject(projectId, { status: "approved" });
    await FDState.syncFromBackend();
    FDToast.success("Project Restored", `"${proj.title}" restored to active status.`);
    closeProjectDrawer();
    renderAllProjects();
  } catch (err) {
    FDToast.error("Action Failed", err.message || "Could not restore project.");
  }
}

function exportProjectsCSV() {
  const rows = FDState.getProjects().map((p) => [
    p.id,
    p.title,
    p.category,
    p.leader?.name || FDState.userName(p.leaderId),
    p.team?.name || FDState.getTeam(p.teamId)?.name || "N/A",
    p.status,
    `${p.progress || 0}%`,
    p.dueDate || "N/A",
  ]);
  exportToCSV(
    ["ID", "Title", "Category", "Leader", "Team", "Status", "Progress", "Due Date"],
    rows,
    "flowdesk-projects-registry.csv",
  );
}

function renderAllProjects() {
  populateFilterOptions();
  updateTabBadges();
  renderProjectsTable();
}

document.addEventListener("DOMContentLoaded", renderAllProjects);
document.addEventListener("fd:synced", renderAllProjects);
