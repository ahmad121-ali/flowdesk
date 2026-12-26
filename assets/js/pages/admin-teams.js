function renderTeamStats() {
  const teams = FDState.getTeams();
  const activeTeams = teams.filter((t) => t.status === "active");
  const totalMembers = teams.reduce((sum, t) => sum + ((t.memberIds || t.members || []).length), 0);
  const avgSize = teams.length ? (totalMembers / teams.length).toFixed(1) : "0";
  const projects = FDState.getProjects();
  const avgProgress = projects.length
    ? Math.round(projects.reduce((sum, p) => sum + (p.progress || 0), 0) / projects.length)
    : 0;

  document.getElementById("stat-total-teams").textContent = teams.length;
  document.getElementById("stat-active-teams").textContent = activeTeams.length;
  document.getElementById("stat-avg-size").textContent = avgSize;
  document.getElementById("stat-completion-rate").textContent = `${avgProgress}%`;
}

function resetTeamFilters() {
  document.getElementById("team-search-input").value = "";
  document.getElementById("team-status-filter").value = "all";
  document.getElementById("team-capacity-filter").value = "all";
  renderTeamsGrid();
}

function renderTeamsGrid() {
  const container = document.getElementById("teams-grid-container");
  if (!container) return;

  const query = (document.getElementById("team-search-input")?.value || "").toLowerCase().trim();
  const statusFilter = document.getElementById("team-status-filter")?.value || "all";
  const capacityFilter = document.getElementById("team-capacity-filter")?.value || "all";

  let list = FDState.getTeams();
  if (statusFilter !== "all") {
    list = list.filter((t) => t.status === statusFilter);
  }
  if (capacityFilter !== "all") {
    list = list.filter((t) => {
      const count = (t.memberIds || []).length;
      const cap = t.capacity || 5;
      if (capacityFilter === "available") return count < cap - 1;
      if (capacityFilter === "almost") return count === cap - 1;
      if (capacityFilter === "full") return count >= cap;
      return true;
    });
  }
  if (query) {
    list = list.filter((t) => {
      const leaderName = (t.leader?.name || FDState.userName(t.leaderId)).toLowerCase();
      return (
        (t.name || "").toLowerCase().includes(query) ||
        leaderName.includes(query) ||
        (t.inviteCode && t.inviteCode.toLowerCase().includes(query))
      );
    });
  }

  if (!list.length) {
    container.innerHTML = `
      <div class="col-12">
        <div class="fd-empty py-5 fd-card">
          <i class="bi bi-people text-muted" style="font-size:2.5rem"></i>
          <div class="fd-empty-title">No Teams Found</div>
          <div class="fd-empty-desc">Adjust your search or filter settings to locate cohorts.</div>
        </div>
      </div>`;
    return;
  }

  container.innerHTML = list
    .map((team) => {
      const leader = team.leader || FDState.getUser(team.leaderId);
      const project = FDState.getProject(team.activeProjectId);
      const memberIds = team.memberIds || (team.members ? team.members.map((m) => m.id) : []);
      const count = memberIds.length;
      const capacity = team.capacity || 5;
      const progress = project ? project.progress || 0 : 0;

      let capacityBadge = `<span class="fd-badge fd-badge-success">${count}/${capacity} Open Spots</span>`;
      if (count >= capacity) {
        capacityBadge = `<span class="fd-badge fd-badge-danger">${count}/${capacity} Full Capacity</span>`;
      } else if (count === capacity - 1) {
        capacityBadge = `<span class="fd-badge fd-badge-warning">${count}/${capacity} Almost Full</span>`;
      }

      const avatars = memberIds.map((id) => avatarHtml(id, "sm")).join("");
      const statusHtml =
        team.status === "active"
          ? '<span class="fd-badge fd-badge-success">Active</span>'
          : '<span class="fd-badge fd-badge-muted">Inactive</span>';

      return `
        <div class="col-lg-6 col-xl-6">
          <div class="fd-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div class="d-flex align-items-center justify-content-between mb-3">
                <div class="d-flex align-items-center gap-2">
                  <div class="fd-avatar fd-avatar-md" style="background:var(--fd-grad-primary)">
                    ${(team.name || "TM").slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h4 style="font-weight:800;color:var(--fd-text-primary);font-size:1.15rem;margin:0">${team.name}</h4>
                    <div class="text-muted" style="font-size:0.75rem">Est. ${formatDate(team.createdAt)}</div>
                  </div>
                </div>
                <div class="d-flex align-items-center gap-2">${statusHtml}</div>
              </div>
              <div class="d-flex align-items-center justify-content-between p-3 mb-3 rounded" style="background:var(--fd-bg-primary);border:1px solid var(--fd-border)">
                <div class="d-flex align-items-center gap-2">
                  ${avatarHtml(team.leaderId, "sm")}
                  <div>
                    <div style="font-weight:600;font-size:0.85rem;color:var(--fd-text-primary)">${leader?.name || "Unassigned Leader"}</div>
                    <div class="text-muted" style="font-size:0.75rem">Team Lead</div>
                  </div>
                </div>
                <div>${capacityBadge}</div>
              </div>
              <div class="mb-3">
                <div class="d-flex align-items-center justify-content-between mb-1" style="font-size:0.75rem">
                  <span class="text-muted text-uppercase fw-bold">Cohort Members (${count}):</span>
                  <span class="text-muted">${Math.max(0, capacity - count)} slots open</span>
                </div>
                <div class="d-flex align-items-center gap-2">
                  <div class="fd-avatar-group">
                    ${avatars || '<span class="text-muted" style="font-size:0.8rem">No members assigned yet</span>'}
                  </div>
                </div>
              </div>
              <div class="p-3 mb-3 rounded border" style="background:var(--fd-bg-primary)">
                <div class="d-flex align-items-center justify-content-between mb-1">
                  <span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary)">Active Project</span>
                  <span class="fw-bold" style="font-size:0.8rem">${progress}%</span>
                </div>
                <div class="fw-semibold text-truncate mb-2" style="font-size:0.9rem;color:var(--fd-text-primary)">
                  ${project ? project.title : '<span class="text-muted">No active project assigned</span>'}
                </div>
                <div class="fd-progress">
                  <div class="fd-progress-bar" style="width:${progress}%"></div>
                </div>
              </div>
            </div>
            <div class="d-flex align-items-center justify-content-between pt-3 border-top mt-2">
              <div class="d-flex align-items-center gap-1">
                <code class="px-2 py-1 rounded" style="background:var(--fd-bg-primary);border:1px solid var(--fd-border);font-size:0.8rem">${team.inviteCode || "—"}</code>
                <button class="btn-fd-icon" style="width:28px;height:28px;font-size:0.75rem" onclick="copyInviteCode('${team.inviteCode || ""}')" title="Copy Invite Code">
                  <i class="bi bi-copy"></i>
                </button>
              </div>
              <button class="btn-fd-primary btn-sm py-1 px-3" onclick="openTeamDrawer('${team.id}')">
                <i class="bi bi-eye"></i> View Details
              </button>
            </div>
          </div>
        </div>`;
    })
    .join("");
}

function copyInviteCode(code) {
  if (!code) return;
  navigator.clipboard
    .writeText(code)
    .then(() => {
      FDToast.success("Code Copied", `Invite code "${code}" copied to clipboard.`);
    })
    .catch(() => {
      FDToast.info("Invite Code", code);
    });
}

function openTeamDrawer(teamId) {
  const team = FDState.getTeam(teamId);
  if (!team) return;

  const leader = team.leader || FDState.getUser(team.leaderId);
  const project = FDState.getProject(team.activeProjectId);
  const memberIds = team.memberIds || (team.members ? team.members.map((m) => m.id) : []);
  const members =
    team.members && team.members.length
      ? team.members
      : memberIds.map((id) => FDState.getUser(id)).filter(Boolean);

  const membersHtml = members
    .map(
      (m) => `
      <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.85rem">
        <div class="d-flex align-items-center gap-2">
          ${avatarHtml(m.id, "xs")}
          <div>
            <div class="fw-semibold">${m.name} ${String(m.id) === String(team.leaderId) ? '<span class="badge bg-warning text-dark" style="font-size:0.6rem">LEAD</span>' : ""}</div>
            <div class="text-muted" style="font-size:0.7rem">${m.email}</div>
          </div>
        </div>
        <span class="fd-badge fd-badge-${m.status === "active" ? "success" : "danger"}">${m.status || "active"}</span>
      </div>`,
    )
    .join("");

  const milestonesHtml = (project?.milestones || [])
    .map(
      (ms) => `
      <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.8rem">
        <div class="d-flex align-items-center gap-2">
          <i class="bi ${ms.done ? "bi-check-circle-fill text-success" : "bi-circle text-muted"}"></i>
          <span class="${ms.done ? "text-decoration-line-through text-muted" : ""}">${ms.title}</span>
        </div>
        <span class="text-muted" style="font-size:0.7rem">${formatDate(ms.dueDate)}</span>
      </div>`,
    )
    .join("");

  const activityHtml = FDState.getActivityLog((a) => memberIds.some((id) => String(id) === String(a.userId)))
    .slice(0, 4)
    .map(
      (a) => `
      <div class="fd-activity-item py-1">
        <div class="fd-activity-icon" style="width:24px;height:24px;font-size:0.7rem;background:var(--fd-accent-light);color:var(--fd-accent)">
          <i class="bi ${a.icon || "bi-activity"}"></i>
        </div>
        <div class="fd-activity-content">
          <div class="fd-activity-text" style="font-size:0.75rem">
            <strong>${FDState.userName(a.userId)}</strong>: ${(a.action || "").replace(/_/g, " ")}
          </div>
          <div class="fd-activity-time" style="font-size:0.68rem">${FDState.relativeTime(a.timestamp)}</div>
        </div>
      </div>`,
    )
    .join("");

  document.getElementById("drawer-team-content").innerHTML = `
    <div class="d-flex align-items-center justify-content-between mb-3">
      <h3 style="font-weight:800;color:var(--fd-text-primary);margin:0">${team.name}</h3>
      <span class="fd-badge fd-badge-${team.status === "active" ? "success" : "muted"}">${(team.status || "active").toUpperCase()}</span>
    </div>
    <div class="fd-card p-3 mb-3">
      <div class="row g-2" style="font-size:0.85rem">
        <div class="col-6 text-muted">Invite Code:</div>
        <div class="col-6 text-end"><code>${team.inviteCode || "—"}</code></div>
        <div class="col-6 text-muted">Created Date:</div>
        <div class="col-6 text-end">${formatDate(team.createdAt)}</div>
        <div class="col-6 text-muted">Capacity Status:</div>
        <div class="col-6 text-end fw-semibold">${memberIds.length} / ${team.capacity || 5} enrolled</div>
      </div>
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Appointed Leader
      </div>
      <div class="d-flex align-items-center gap-3">
        ${avatarHtml(team.leaderId, "md")}
        <div>
          <div class="fw-bold" style="font-size:0.9rem">${leader?.name || "Unassigned"}</div>
          <div class="text-muted" style="font-size:0.75rem">${leader?.email || ""} ${leader?.phone ? "· " + leader.phone : ""}</div>
        </div>
      </div>
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Cohort Members (${members.length})
      </div>
      ${membersHtml || '<div class="text-muted" style="font-size:0.85rem">No students currently in team.</div>'}
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Assigned Project &amp; Milestones
      </div>
      ${
        project
          ? `
            <div class="fw-bold mb-1" style="color:var(--fd-text-primary)">${project.title}</div>
            <div class="d-flex justify-content-between mb-2" style="font-size:0.75rem">
              <span class="text-muted">${project.category}</span>
              <span class="fw-bold">${project.progress || 0}% Complete</span>
            </div>
            <div class="fd-progress mb-3">
              <div class="fd-progress-bar" style="width:${project.progress || 0}%"></div>
            </div>
            <div style="font-size:0.75rem;font-weight:600;margin-bottom:0.25rem">Milestone Checklist:</div>
            ${milestonesHtml || '<div class="text-muted" style="font-size:0.8rem">No milestones defined.</div>'}`
          : '<div class="text-muted" style="font-size:0.85rem">No project currently tied to this team.</div>'
      }
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Recent Team Actions
      </div>
      ${activityHtml || '<div class="text-muted" style="font-size:0.8rem">No recent activity logs for team members.</div>'}
    </div>`;

  document.getElementById("drawer-team-footer").innerHTML = `
    <button class="btn-fd-secondary" onclick="closeTeamDrawer()">Close</button>
    <div class="d-flex gap-2">
      <button class="btn-fd-danger" onclick="deleteTeamConfirm('${team.id}')">
        <i class="bi bi-trash"></i> Delete
      </button>
      <button class="btn-fd-primary" onclick="closeTeamDrawer(); openAssignModalForTeam('${team.id}');">
        <i class="bi bi-link-45deg"></i> Reassign Project
      </button>
    </div>`;

  const drawerOverlay = document.getElementById("drawer-team-details");
  drawerOverlay.classList.add("open");
  drawerOverlay.querySelector(".fd-drawer").classList.add("open");
}

function openAssignModalForTeam(teamId) {
  const select = document.getElementById("assign-modal-team");
  if (select && teamId) select.value = teamId;
  FDModal.open("modal-group-assignment");
}

function closeTeamDrawer() {
  const drawerOverlay = document.getElementById("drawer-team-details");
  if (!drawerOverlay) return;
  drawerOverlay.classList.remove("open");
  drawerOverlay.querySelector(".fd-drawer").classList.remove("open");
}

function populateAssignmentModals() {
  const teamSelect = document.getElementById("assign-modal-team");
  const projectSelect = document.getElementById("assign-modal-project");
  const leaderSelect = document.getElementById("new-team-leader");

  const teams = FDState.getTeams();
  const projects = FDState.getProjects();
  const leaders = FDState.getUsers((u) => u.role === "leader");

  if (teamSelect) {
    teamSelect.innerHTML = teams.length
      ? teams
          .map((t) => `<option value="${t.id}">${t.name} (${(t.memberIds || []).length}/${t.capacity || 5})</option>`)
          .join("")
      : '<option value="">No teams available</option>';
  }
  if (projectSelect) {
    projectSelect.innerHTML = projects.length
      ? projects.map((p) => `<option value="${p.id}">${p.title} (${p.category})</option>`).join("")
      : '<option value="">No projects available</option>';
  }
  if (leaderSelect) {
    leaderSelect.innerHTML =
      '<option value="">None (Assign Later)</option>' +
      leaders.map((u) => `<option value="${u.id}">${u.name} (${u.department || "CS"})</option>`).join("");
  }
}

async function handleAssignProjectSubmit(event) {
  event.preventDefault();
  const teamId = document.getElementById("assign-modal-team").value;
  const projectId = document.getElementById("assign-modal-project").value;
  const team = FDState.getTeam(teamId);
  const project = FDState.getProject(projectId);
  if (!team || !project) {
    FDToast.error("Validation Error", "Please select both a team and a project.");
    return;
  }

  try {
    await FDState.updateTeam(teamId, { activeProjectId: projectId });
    await FDState.syncFromBackend();
    FDToast.success("Project Assigned", `"${project.title}" is now active for ${team.name}.`);
    FDModal.close("modal-group-assignment");
    renderAllTeams();
  } catch (err) {
    FDToast.error("Assignment Failed", err.message || "Could not assign project to team.");
  }
}

async function handleCreateTeamSubmit(event) {
  event.preventDefault();
  const name = document.getElementById("new-team-name").value.trim();
  const capacity = parseInt(document.getElementById("new-team-capacity").value, 10) || 5;
  const leaderId = document.getElementById("new-team-leader").value || null;
  const inviteCode = document.getElementById("new-team-code").value.trim();

  if (!name) {
    FDToast.error("Validation Error", "Team name is required.");
    return;
  }

  try {
    const created = await FDState.addTeam({
      name,
      capacity,
      leader_id: leaderId,
      inviteCode: inviteCode || undefined,
    });
    await FDState.syncFromBackend();
    FDToast.success(
      "Team Created",
      `${created?.name || name} created with invite code ${created?.inviteCode || "generated"}.`,
    );
    FDModal.close("modal-create-team");
    event.target.reset();
    renderAllTeams();
  } catch (err) {
    FDToast.error("Creation Failed", err.message || "Could not create team.");
  }
}

function deleteTeamConfirm(teamId) {
  const team = FDState.getTeam(teamId);
  if (!team) return;
  FDConfirm.show(
    "Delete Team",
    `Are you sure you want to delete "${team.name}"?`,
    async () => {
      try {
        await FDState.deleteTeam(teamId);
        await FDState.syncFromBackend();
        FDToast.warning("Team Deleted", `"${team.name}" has been removed.`);
        closeTeamDrawer();
        renderAllTeams();
      } catch (err) {
        FDToast.error("Delete Failed", err.message || "Could not delete team.");
      }
    },
    "danger",
  );
}

function renderAllTeams() {
  renderTeamStats();
  renderTeamsGrid();
  populateAssignmentModals();
}

document.addEventListener("DOMContentLoaded", renderAllTeams);
document.addEventListener("fd:synced", renderAllTeams);
