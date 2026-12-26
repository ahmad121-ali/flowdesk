let activeDrawerUserId = null;

function renderUserStats() {
  const users = FDState.getUsers();
  document.getElementById("count-total").textContent = users.length;
  document.getElementById("count-leaders").textContent = users.filter((u) => u.role === "leader").length;
  document.getElementById("count-members").textContent = users.filter((u) => u.role === "member").length;
  document.getElementById("count-active").textContent = users.filter((u) => u.status === "active").length;
  document.getElementById("count-inactive").textContent = users.filter(
    (u) => u.status === "inactive" || u.status === "suspended",
  ).length;
}

function resetUserFilters() {
  document.getElementById("user-search").value = "";
  document.getElementById("user-role-filter").value = "all";
  document.getElementById("user-status-filter").value = "all";
  renderUsersTable();
}

function renderUsersTable() {
  const tbody = document.getElementById("users-table-body");
  if (!tbody) return;

  const query = (document.getElementById("user-search")?.value || "").toLowerCase().trim();
  const roleFilter = document.getElementById("user-role-filter")?.value || "all";
  const statusFilter = document.getElementById("user-status-filter")?.value || "all";

  let list = FDState.getUsers();
  if (roleFilter !== "all") {
    list = list.filter((u) =>
      roleFilter === "admin" || roleFilter === "teacher"
        ? u.role === "admin" || u.role === "teacher"
        : u.role === roleFilter,
    );
  }
  if (statusFilter !== "all") {
    list = list.filter((u) =>
      statusFilter === "inactive"
        ? u.status === "inactive" || u.status === "suspended"
        : u.status === statusFilter,
    );
  }
  if (query) {
    list = list.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(query) ||
        (u.email || "").toLowerCase().includes(query) ||
        (u.department && u.department.toLowerCase().includes(query)),
    );
  }

  if (!list.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8">
          <div class="fd-empty py-4">
            <i class="bi bi-people text-muted" style="font-size:2rem"></i>
            <div class="fd-empty-title">No Users Found</div>
            <div class="fd-empty-desc">No accounts match your current filter parameters.</div>
          </div>
        </td>
      </tr>`;
    return;
  }

  const teamCounts = {};
  FDState.getTeams().forEach((team) => {
    (team.memberIds || []).forEach((uid) => {
      teamCounts[uid] = (teamCounts[uid] || 0) + 1;
    });
  });

  tbody.innerHTML = list
    .map((user) => {
      const team = FDState.getTeam(user.teamId);
      const isSuspended = user.status === "inactive" || user.status === "suspended";
      const hasMultiTeam = (teamCounts[user.id] || (user.teamId ? 1 : 0)) > 1;
      const roleBadge =
        user.role === "admin" || user.role === "teacher"
          ? '<span class="fd-badge fd-badge-primary"><i class="bi bi-shield-lock-fill"></i> Super Admin / Teacher</span>'
          : user.role === "leader"
            ? '<span class="fd-badge fd-badge-warning"><i class="bi bi-star"></i> Leader</span>'
            : '<span class="fd-badge fd-badge-violet"><i class="bi bi-person"></i> Member</span>';
      const statusHtml = isSuspended
        ? '<span class="fd-badge fd-badge-danger">Suspended</span>'
        : '<span class="fd-badge fd-badge-success">Active</span>';

      return `
        <tr style="cursor:pointer" onclick="openUserDrawer('${user.id}')">
          <td style="max-width:140px">
            <div class="d-flex align-items-center gap-2">
              ${avatarHtml(user.id, "sm")}
              <div class="min-w-0">
                <div class="text-truncate" style="font-weight:700;color:var(--fd-text-primary);font-size:0.82rem" title="${user.name}">
                  ${user.name}
                </div>
                ${
                  hasMultiTeam
                    ? `<span class="fd-badge fd-badge-warning py-0" style="font-size:0.65rem"><i class="bi bi-exclamation-triangle"></i> Multi-team Conflict</span>`
                    : ""
                }
              </div>
            </div>
          </td>
          <td class="text-truncate" style="font-size:0.76rem;color:var(--fd-text-secondary);max-width:130px" title="${user.email}">${user.email}</td>
          <td style="white-space:nowrap">${roleBadge}</td>
          <td class="text-truncate" style="font-size:0.76rem;max-width:105px" title="${user.department || "Computer Science"}">${user.department || "Computer Science"}</td>
          <td style="white-space:nowrap">
            ${team ? `<span class="fd-badge fd-badge-primary">${truncate(team.name, 14)}</span>` : '<span class="text-muted" style="font-size:0.8rem">—</span>'}
          </td>
          <td style="white-space:nowrap">${statusHtml}</td>
          <td style="font-size:0.78rem;white-space:nowrap">${formatDate(user.joined || user.createdAt)}</td>
          <td class="text-end" onclick="event.stopPropagation()">
            <div class="d-flex align-items-center justify-content-end gap-1">
              <button class="btn-fd-icon" onclick="openUserDrawer('${user.id}')" title="Inspect Dossier">
                <i class="bi bi-person-lines-fill"></i>
              </button>
              <button class="btn-fd-icon" onclick="openChangeRoleModal('${user.id}')" title="Change Role">
                <i class="bi bi-shield-lock"></i>
              </button>
              <button class="btn-fd-icon ${isSuspended ? "text-success" : "text-danger"}" onclick="toggleUserStatus('${user.id}')" title="${isSuspended ? "Activate User" : "Suspend User"}">
                <i class="bi ${isSuspended ? "bi-check-circle" : "bi-slash-circle"}"></i>
              </button>
            </div>
          </td>
        </tr>`;
    })
    .join("");
}

function openUserDrawer(userId) {
  const user = FDState.getUser(userId);
  if (!user) return;
  activeDrawerUserId = user.id;

  const team = FDState.getTeam(user.teamId);
  const project = FDState.getProject(user.projectId);
  const tasks = FDState.getTasks((t) => String(t.assigneeId) === String(user.id));
  const isSuspended = user.status === "inactive" || user.status === "suspended";

  const tasksHtml = tasks
    .map(
      (t) => `
      <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.8rem">
        <div>
          <div class="fw-semibold text-truncate" style="max-width:260px">${t.title}</div>
          <div class="text-muted" style="font-size:0.7rem">Due ${formatDate(t.dueDate)}</div>
        </div>
        <div class="d-flex align-items-center gap-1">
          ${priorityBadge(t.priority)}
          ${statusBadge(t.status)}
        </div>
      </div>`,
    )
    .join("");

  const roleColor =
    user.role === "teacher" || user.role === "admin"
      ? "primary"
      : user.role === "leader"
        ? "warning"
        : "violet";

  document.getElementById("drawer-user-content").innerHTML = `
    <div class="d-flex align-items-center gap-3 mb-4 p-3 rounded" style="background:var(--fd-bg-primary);border:1px solid var(--fd-border)">
      <div class="fd-avatar fd-avatar-lg" style="background:${user.avatarColor || "var(--fd-grad-primary)"};font-size:1.25rem">${user.avatar || "U"}</div>
      <div>
        <h4 style="font-weight:800;color:var(--fd-text-primary);margin-bottom:0.2rem">${user.name}</h4>
        <div class="text-muted" style="font-size:0.8rem">${user.email}</div>
        <div class="d-flex gap-2 mt-2">
          <span class="fd-badge fd-badge-${roleColor}">${(user.role || "member").toUpperCase()}</span>
          <span class="fd-badge fd-badge-${isSuspended ? "danger" : "success"}">${(user.status || "active").toUpperCase()}</span>
        </div>
      </div>
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Academic Background &amp; Contact
      </div>
      <div class="row g-2" style="font-size:0.85rem">
        <div class="col-6 text-muted">Department:</div>
        <div class="col-6 fw-semibold text-end">${user.department || "Computer Science"}</div>
        <div class="col-6 text-muted">Phone:</div>
        <div class="col-6 text-end">${user.phone || "Not provided"}</div>
        <div class="col-6 text-muted">Enrollment Date:</div>
        <div class="col-6 text-end">${formatDate(user.joined || user.createdAt)}</div>
      </div>
      ${user.bio ? `<div class="mt-3 pt-2 border-top text-muted" style="font-size:0.8rem;line-height:1.5">"${user.bio}"</div>` : ""}
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Team &amp; Active Project
      </div>
      <div class="d-flex align-items-center justify-content-between mb-2">
        <span class="text-muted" style="font-size:0.85rem">Group Assignment:</span>
        <span class="fd-badge fd-badge-primary">${team ? team.name : "Unassigned"}</span>
      </div>
      <div class="d-flex align-items-center justify-content-between mb-2">
        <span class="text-muted" style="font-size:0.85rem">Active Project:</span>
        <span class="fw-semibold text-truncate" style="max-width:200px;font-size:0.85rem">${project ? project.title : "None assigned"}</span>
      </div>
    </div>
    <div class="fd-card p-3 mb-3">
      <div class="d-flex align-items-center justify-content-between mb-2">
        <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary)">
          Assigned Tasks (${tasks.length})
        </div>
      </div>
      ${tasksHtml || '<div class="text-muted" style="font-size:0.85rem">No individual tasks currently assigned.</div>'}
    </div>`;

  document.getElementById("drawer-user-footer").innerHTML = `
    <button class="btn-fd-secondary" onclick="closeUserDrawer()">Close</button>
    <div class="d-flex gap-2">
      <button class="btn-fd-secondary" onclick="openChangeRoleModal('${user.id}')">
        <i class="bi bi-shield-lock"></i> Change Role
      </button>
      <button class="${isSuspended ? "btn-fd-success" : "btn-fd-danger"}" onclick="toggleUserStatus('${user.id}')">
        <i class="bi ${isSuspended ? "bi-check2" : "bi-slash-circle"}"></i> ${isSuspended ? "Activate" : "Suspend"}
      </button>
    </div>`;

  const drawerOverlay = document.getElementById("drawer-user-details");
  drawerOverlay.classList.add("open");
  drawerOverlay.querySelector(".fd-drawer").classList.add("open");
}

function closeUserDrawer() {
  const drawerOverlay = document.getElementById("drawer-user-details");
  if (!drawerOverlay) return;
  drawerOverlay.classList.remove("open");
  drawerOverlay.querySelector(".fd-drawer").classList.remove("open");
}

function openChangeRoleModal(userId) {
  const user = FDState.getUser(userId);
  if (!user) return;
  document.getElementById("role-modal-user-id").value = user.id;
  document.getElementById("role-modal-user-name").textContent = `${user.name} (${user.email})`;
  document.getElementById("role-modal-select").value = user.role;
  FDModal.open("modal-change-role");
}

async function submitRoleChange(event) {
  event.preventDefault();
  const userId = document.getElementById("role-modal-user-id").value;
  const newRole = document.getElementById("role-modal-select").value;
  const user = FDState.getUser(userId);
  if (!user) return;

  try {
    await FDState.updateUser(userId, { role: newRole });
    await FDState.syncFromBackend();
    FDToast.success("Role Updated", `${user.name} is now designated as ${newRole.toUpperCase()}.`);
    FDModal.close("modal-change-role");
    if (String(activeDrawerUserId) === String(userId)) {
      openUserDrawer(userId);
    }
    renderAllUsers();
  } catch (err) {
    FDToast.error("Update Failed", err.message || "Could not update user role.");
  }
}

function toggleUserStatus(userId) {
  const user = FDState.getUser(userId);
  if (!user) return;
  const isSuspended = user.status === "inactive" || user.status === "suspended";
  const nextStatus = isSuspended ? "active" : "inactive";
  const verb = isSuspended ? "activate" : "suspend";

  FDConfirm.show(
    `${isSuspended ? "Activate" : "Suspend"} Account`,
    `Are you sure you want to ${verb} the account for ${user.name}?`,
    async () => {
      try {
        await FDState.updateUser(userId, { status: nextStatus });
        await FDState.syncFromBackend();
        FDToast.warning(
          `Account ${isSuspended ? "Activated" : "Suspended"}`,
          `${user.name} account status updated to ${nextStatus.toUpperCase()}.`,
        );
        if (String(activeDrawerUserId) === String(userId)) {
          openUserDrawer(userId);
        }
        renderAllUsers();
      } catch (err) {
        FDToast.error("Update Failed", err.message || "Could not update account status.");
      }
    },
    isSuspended ? "success" : "danger",
  );
}

async function submitInviteUser(event) {
  event.preventDefault();
  const name = document.getElementById("invite-name").value.trim();
  const email = document.getElementById("invite-email").value.trim();
  const department = document.getElementById("invite-dept").value;
  const role = document.getElementById("invite-role").value;

  if (!name || !email) {
    FDToast.error("Validation Error", "Name and email are required.");
    return;
  }

  try {
    const created = await FDState.addUser({ name, email, department, role });
    await FDState.syncFromBackend();
    FDToast.success("User Enrolled", `Account created for ${created?.name || name}.`);
    FDModal.close("modal-invite-user");
    event.target.reset();
    renderAllUsers();
  } catch (err) {
    FDToast.error("Enrollment Failed", err.message || "Could not enroll user.");
  }
}

function exportUsersCSV() {
  const rows = FDState.getUsers().map((u) => [
    u.id,
    u.name,
    u.email,
    u.role,
    u.department || "Computer Science",
    u.teamId || "Unassigned",
    u.status,
    u.joined || u.createdAt || "",
  ]);
  exportToCSV(
    ["User ID", "Name", "Email", "Role", "Department", "Team ID", "Status", "Joined Date"],
    rows,
    "flowdesk-users-roster.csv",
  );
}

function renderAllUsers() {
  renderUserStats();
  renderUsersTable();
}

document.addEventListener("DOMContentLoaded", renderAllUsers);
document.addEventListener("fd:synced", renderAllUsers);
