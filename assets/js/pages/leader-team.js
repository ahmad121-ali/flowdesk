let cachedInvitations = [];

function getLeaderTeam() {
  const currentUser = FDState.getCurrentUser();
  const teams = FDState.getTeams();
  return (
    teams.find((t) => String(t.leaderId) === String(currentUser.id)) ||
    teams.find((t) => (t.memberIds || []).some((id) => String(id) === String(currentUser.id))) ||
    teams[0] ||
    null
  );
}

function renderTeamMembers() {
  const container = document.getElementById("members-grid-container");
  if (!container) return;

  const team = getLeaderTeam();
  if (!team) {
    document.getElementById("member-count-badge").textContent = "0";
    document.getElementById("team-capacity-text").textContent = "No Team Assigned";
    container.innerHTML =
      '<div class="col-12"><div class="fd-empty py-4 fd-card"><div class="fd-empty-title">No Team Found</div><div class="fd-empty-desc">You are not assigned to a team yet.</div></div></div>';
    return;
  }

  const leaderId = team.leaderId;
  const memberIds = team.memberIds || (team.members ? team.members.map((m) => m.id) : []);
  const activeProjectId =
    team.activeProjectId ||
    FDState.getProjects().find((p) => String(p.teamId) === String(team.id))?.id ||
    null;
  const tasks = activeProjectId
    ? FDState.getTasks((tk) => String(tk.projectId) === String(activeProjectId))
    : FDState.getTasks();

  document.getElementById("member-count-badge").textContent = memberIds.length;
  document.getElementById("team-capacity-text").textContent = `${memberIds.length} / ${team.capacity || 5} Members`;

  const headerName = document.getElementById("team-header-name");
  if (headerName) headerName.textContent = team.name || "My Team";
  const headerStatus = document.getElementById("team-header-status");
  if (headerStatus) headerStatus.textContent = team.status === "active" ? "Active Team" : "Inactive Team";
  const headerProject = document.getElementById("team-header-project");
  if (headerProject) {
    const proj = activeProjectId ? FDState.getProject(activeProjectId) : null;
    headerProject.textContent = proj ? proj.title : "Not assigned";
  }
  const headerCode = document.getElementById("team-header-invite-code");
  if (headerCode) headerCode.textContent = team.inviteCode || "—";
  const modalCode = document.getElementById("modal-invite-code-display");
  if (modalCode) modalCode.textContent = team.inviteCode || "—";

  const transferSelect = document.getElementById("transfer-target-team");
  if (transferSelect) {
    const otherTeams = FDState.getTeams().filter((t) => String(t.id) !== String(team.id));
    transferSelect.innerHTML = otherTeams.length
      ? otherTeams
          .map((t) => {
            const lead = t.leader || FDState.getUser(t.leaderId);
            return `<option value="${t.id}">${t.name} — Lead: ${lead?.name || "Unassigned"}</option>`;
          })
          .join("")
      : '<option value="">No other teams available</option>';
  }

  container.innerHTML = memberIds
    .map((uid) => {
      const user = FDState.getUser(uid) || (team.members && team.members.find((m) => String(m.id) === String(uid)));
      if (!user) return "";
      const userTasks = tasks.filter((t) => String(t.assigneeId) === String(uid));
      const doneTasks = userTasks.filter((t) => t.status === "done");
      const total = userTasks.length;
      const done = doneTasks.length;
      const pct = total > 0 ? Math.round((done / total) * 100) : 0;
      const isLeader = String(uid) === String(leaderId);

      return `
        <div class="col-md-6 col-xl-3">
          <div class="card h-100" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card);display:flex;flex-direction:column">
            <div class="p-4 text-center border-bottom" style="border-color:var(--fd-border-light)!important">
              <div class="d-flex justify-content-center mb-3">
                <div class="fd-avatar fd-avatar-lg" style="background:${user.avatarColor || "var(--fd-grad-primary)"};width:64px;height:64px;font-size:1.3rem;box-shadow:0 4px 14px rgba(0,0,0,0.12)">
                  ${user.avatar || "U"}
                </div>
              </div>
              <h5 class="fw-bold mb-1 text-truncate" style="color:var(--fd-text-primary);font-size:1.05rem">${user.name}</h5>
              <div class="mb-2">
                ${isLeader ? '<span class="fd-badge fd-badge-primary"><i class="bi bi-shield-check"></i> Group Leader</span>' : '<span class="fd-badge fd-badge-muted no-dot">Team Member</span>'}
              </div>
              <div style="font-size:0.75rem;color:var(--fd-text-tertiary)" class="text-truncate">
                <i class="bi bi-envelope"></i> ${user.email}
              </div>
              <div style="font-size:0.72rem;color:var(--fd-text-tertiary);margin-top:0.25rem">
                Joined: ${formatDate(user.joined || user.createdAt)}
              </div>
            </div>
            <div class="p-3" style="flex:1">
              <div class="d-flex justify-content-between mb-1" style="font-size:0.8125rem">
                <span style="color:var(--fd-text-secondary)">Tasks Assigned</span>
                <strong style="color:var(--fd-text-primary)">${total} tasks</strong>
              </div>
              <div class="d-flex justify-content-between mb-2" style="font-size:0.8125rem">
                <span style="color:var(--fd-text-secondary)">Completion Rate</span>
                <strong style="color:var(--fd-success)">${done}/${total} (${pct}%)</strong>
              </div>
              <div class="fd-progress fd-progress-sm mb-3">
                <div class="fd-progress-bar" style="width:${pct}%;background:${pct >= 80 ? "var(--fd-grad-success)" : "var(--fd-grad-primary)"}"></div>
              </div>
              <div class="pt-2 border-top" style="border-color:var(--fd-border-light)!important">
                <div style="font-size:0.72rem;color:var(--fd-text-tertiary);margin-bottom:0.75rem">
                  <i class="bi bi-building"></i> ${user.department || "Computer Science"}
                </div>
                <div class="d-flex flex-column gap-2">
                  <button class="btn-fd-secondary w-100 justify-content-center" style="font-size:0.78rem;padding:0.4rem" onclick="openTransferModal('${uid}', '${(user.name || "").replace(/'/g, "\\'")}')">
                    <i class="bi bi-arrow-left-right"></i> Reassign Team
                  </button>
                  ${
                    isLeader
                      ? '<button class="btn-fd-ghost w-100 justify-content-center text-muted" style="font-size:0.78rem;cursor:not-allowed" disabled title="You cannot remove yourself as group leader"><i class="bi bi-slash-circle"></i> Leader (Self)</button>'
                      : `<button class="btn-fd-danger w-100 justify-content-center" style="font-size:0.78rem;padding:0.4rem" onclick="confirmRemoveMember('${uid}', '${(user.name || "").replace(/'/g, "\\'")}')"><i class="bi bi-person-x"></i> Remove Member</button>`
                  }
                </div>
              </div>
            </div>
          </div>
        </div>`;
    })
    .join("");
}

async function renderPendingInvitations() {
  const tbody = document.getElementById("invitations-table-body");
  if (!tbody) return;
  const team = getLeaderTeam();
  if (!team) return;

  let list = [];
  if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
    try {
      const res = await FDApi.invitations.getAll();
      cachedInvitations = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
    } catch (err) {
      console.warn("Could not load invitations:", err);
    }
  }
  list = cachedInvitations.filter((inv) => String(inv.team_id || inv.teamId) === String(team.id));

  if (!list.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="text-center p-4 text-muted" style="font-size:0.875rem">
          <i class="bi bi-inbox text-muted" style="font-size:1.5rem"></i>
          <div class="mt-1">No pending invitations. Click "Invite Member" above to invite teammates.</div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((inv) => {
      const email = inv.invited_email || inv.invitedEmail;
      const sender = inv.sender?.name || FDState.userName(inv.sent_by || inv.sentBy);
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              <i class="bi bi-envelope text-accent"></i>
              <span class="fw-semibold" style="color:var(--fd-text-primary)">${email}</span>
            </div>
          </td>
          <td><code class="fw-bold" style="color:var(--fd-accent)">${inv.code || team.inviteCode || "—"}</code></td>
          <td>${sender}</td>
          <td>${formatDate(inv.sent_at || inv.sentAt || inv.created_at)}</td>
          <td>${statusBadge(inv.status || "pending")}</td>
          <td class="text-end">
            <button class="btn-fd-ghost" style="padding:0.25rem 0.5rem;font-size:0.75rem" onclick="resendInvite('${inv.id}', '${email}')" title="Resend invite">
              <i class="bi bi-arrow-repeat"></i> Resend
            </button>
            <button class="btn-fd-ghost text-danger-fd" style="padding:0.25rem 0.5rem;font-size:0.75rem" onclick="revokeInvite('${inv.id}', '${email}')" title="Revoke invite">
              <i class="bi bi-trash"></i> Revoke
            </button>
          </td>
        </tr>`;
    })
    .join("");
}

function renderTeamActivity() {
  const container = document.getElementById("team-activity-list");
  if (!container) return;
  const team = getLeaderTeam();
  if (!team) {
    container.innerHTML = '<div class="p-3 text-center text-muted" style="font-size:0.875rem">No recent activity recorded.</div>';
    return;
  }
  const memberIds = team.memberIds || (team.members ? team.members.map((m) => m.id) : [team.leaderId]);
  const logs = FDState.getActivityLog((a) => memberIds.some((id) => String(id) === String(a.userId))).slice(0, 10);

  if (!logs.length) {
    container.innerHTML =
      '<div class="p-3 text-center text-muted" style="font-size:0.875rem">No recent activity recorded for this team.</div>';
    return;
  }

  container.innerHTML = logs
    .map(
      (a) => `
      <div class="fd-activity-item">
        <div class="fd-activity-icon" style="background:var(--fd-accent-light);color:var(--fd-accent)">
          <i class="bi ${a.icon || "bi-activity"}"></i>
        </div>
        <div class="fd-activity-content">
          <div class="fd-activity-text">
            <strong>${FDState.userName(a.userId)}</strong> ${formatActivityText(a)}
          </div>
          <div class="fd-activity-time"><i class="bi bi-clock"></i> ${FDState.relativeTime(a.timestamp)}</div>
        </div>
      </div>`,
    )
    .join("");
}

function formatActivityText(log) {
  const title = log.entityTitle ? `<strong>"${truncate(log.entityTitle, 40)}"</strong>` : "";
  switch (log.action) {
    case "submitted_proposal":
      return `submitted project proposal: ${title}`;
    case "created_task":
      return `created task ${title}`;
    case "submitted_deliverable":
      return `uploaded deliverable ${title}`;
    case "completed_task":
      return `completed task ${title}`;
    case "moved_task":
      return `moved ${title} on Kanban board`;
    case "invited_member":
      return `sent invitation to ${title}`;
    case "milestone_completed":
      return `reached milestone: ${title}`;
    case "accepted_deliverable":
      return `accepted deliverable ${title}`;
    default:
      return `${(log.action || "").replace(/_/g, " ")} ${title}`;
  }
}

function copyInviteCode(code) {
  navigator.clipboard
    .writeText(code)
    .then(() => FDToast.success("Code Copied", `Team invite code "${code}" copied to clipboard.`))
    .catch(() => FDToast.info("Team Code", code));
}

async function handleSendInvite(event) {
  event.preventDefault();
  const emailInput = document.getElementById("invite-email");
  const email = emailInput.value.trim();
  if (!validateEmail(emailInput)) return;

  const team = getLeaderTeam();
  if (!team) return;

  if ((team.memberIds || []).length >= (team.capacity || 5)) {
    FDToast.warning("Capacity Limit", `${team.name} is currently at maximum capacity (${team.capacity || 5} members).`);
    return;
  }

  try {
    await FDApi.invitations.create({
      team_id: team.id,
      invited_email: email,
    });
    FDToast.success("Invitation Sent", `Invitation dispatched to ${email}.`);
    FDModal.close("modal-invite-member");
    document.getElementById("form-invite-member").reset();
    await renderPendingInvitations();
  } catch (err) {
    FDToast.error("Invitation Failed", err.message || "Could not send invitation.");
  }
}

async function resendInvite(inviteId, email) {
  try {
    await FDApi.invitations.resend(inviteId);
    FDToast.info("Invitation Resent", `Reminder invitation sent to ${email}.`);
  } catch (err) {
    FDToast.error("Resend Failed", err.message || "Could not resend invitation.");
  }
}

function revokeInvite(inviteId, email) {
  FDConfirm.show(
    "Revoke Invitation",
    `Are you sure you want to revoke the invitation for ${email}?`,
    async () => {
      try {
        await FDApi.invitations.delete(inviteId);
        FDToast.warning("Invitation Revoked", `Invite for ${email} was cancelled.`);
        await renderPendingInvitations();
      } catch (err) {
        FDToast.error("Revoke Failed", err.message || "Could not revoke invitation.");
      }
    },
    "warning",
  );
}

function confirmRemoveMember(userId, name) {
  const team = getLeaderTeam();
  if (!team) return;
  FDConfirm.show(
    `Remove ${name}?`,
    `Are you sure you want to remove ${name} from ${team.name}? Any tasks assigned to ${name} will need to be reassigned.`,
    async () => {
      try {
        await FDApi.teams.removeMember(team.id, userId);
        await FDState.syncFromBackend();
        FDToast.warning("Member Removed", `${name} has been removed from ${team.name}.`);
        renderAllLeaderTeam();
      } catch (err) {
        FDToast.error("Remove Failed", err.message || "Could not remove member.");
      }
    },
    "danger",
  );
}

function openTransferModal(userId, name) {
  document.getElementById("transfer-member-id").value = userId;
  document.getElementById("transfer-member-name").value = name;
  FDModal.open("modal-transfer-member");
}

async function handleTransferMember(event) {
  event.preventDefault();
  const team = getLeaderTeam();
  const userId = document.getElementById("transfer-member-id").value;
  const memberName = document.getElementById("transfer-member-name").value;
  const targetSelect = document.getElementById("transfer-target-team");
  const targetTeamId = targetSelect.value;
  const targetTeamName = targetSelect.options[targetSelect.selectedIndex]?.text || "target team";

  if (!team || !targetTeamId) return;

  try {
    await FDApi.teams.transferMember(team.id, {
      user_id: userId,
      target_team_id: targetTeamId,
    });
    await FDState.syncFromBackend();
    FDToast.success("Member Transferred", `${memberName} has been transferred to ${targetTeamName}.`);
    FDModal.close("modal-transfer-member");
    document.getElementById("form-transfer-member").reset();
    renderAllLeaderTeam();
  } catch (err) {
    FDToast.error("Transfer Failed", err.message || "Could not transfer member.");
  }
}

function renderAllLeaderTeam() {
  renderTeamMembers();
  renderPendingInvitations();
  renderTeamActivity();
}

document.addEventListener("DOMContentLoaded", renderAllLeaderTeam);
document.addEventListener("fd:synced", renderAllLeaderTeam);
