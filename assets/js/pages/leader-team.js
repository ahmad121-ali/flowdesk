function getAlphaTeam() {
  return (
    FDState.getTeams()[0] || {
      id: ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1),
      name: "Alpha Squad",
      leaderId: "u2",
      memberIds: ["u2", "u5", "u6", "u7"],
      capacity: 5,
      inviteCode: "ALPHA-7X9K",
    }
  );
}
function renderTeamMembers() {
  const e = document.getElementById("members-grid-container");
  if (!e) return;
  const t = getAlphaTeam(),
    n = t.memberIds || ["u2", "u5", "u6", "u7"],
    i = FDState.getTasks((e) => "p1" === e.projectId);
  ((document.getElementById("member-count-badge").textContent = n.length),
    (document.getElementById("team-capacity-text").textContent =
      `${n.length} / ${t.capacity || 5} Members`),
    (e.innerHTML = n
      .map((e) => {
        const t = FDState.getUser(e);
        if (!t) return "";
        const n = i.filter((t) => t.assigneeId === e),
          a = n.filter((e) => "done" === e.status),
          r = n.length,
          s = a.length,
          d = r > 0 ? Math.round((s / r) * 100) : 0,
          o = "u2" === e;
        return `\n          <div class="col-md-6 col-xl-3">\n            <div class="card h-100" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card);display:flex;flex-direction:column">\n              <div class="p-4 text-center border-bottom" style="border-color:var(--fd-border-light)!important">\n                <div class="d-flex justify-content-center mb-3">\n                  <div class="fd-avatar fd-avatar-lg" style="background:${t.avatarColor};width:64px;height:64px;font-size:1.3rem;box-shadow:0 4px 14px rgba(0,0,0,0.12)">\n                    ${t.avatar}\n                  </div>\n                </div>\n                <h5 class="fw-bold mb-1 text-truncate" style="color:var(--fd-text-primary);font-size:1.05rem">${t.name}</h5>\n                <div class="mb-2">\n                  ${o ? '<span class="fd-badge fd-badge-primary"><i class="bi bi-shield-check"></i> Group Leader</span>' : '<span class="fd-badge fd-badge-muted no-dot">Team Member</span>'}\n                </div>\n                <div style="font-size:0.75rem;color:var(--fd-text-tertiary)" class="text-truncate">\n                  <i class="bi bi-envelope"></i> ${t.email}\n                </div>\n                <div style="font-size:0.72rem;color:var(--fd-text-tertiary);margin-top:0.25rem">\n                  Joined: ${formatDate(t.joined || "2024-09-01")}\n                </div>\n              </div>\n\n              <div class="p-3" style="flex:1">\n                <div class="d-flex justify-content-between mb-1" style="font-size:0.8125rem">\n                  <span style="color:var(--fd-text-secondary)">Tasks Assigned</span>\n                  <strong style="color:var(--fd-text-primary)">${r} tasks</strong>\n                </div>\n                <div class="d-flex justify-content-between mb-2" style="font-size:0.8125rem">\n                  <span style="color:var(--fd-text-secondary)">Completion Rate</span>\n                  <strong style="color:var(--fd-success)">${s}/${r} (${d}%)</strong>\n                </div>\n                <div class="fd-progress fd-progress-sm mb-3">\n                  <div class="fd-progress-bar" style="width:${d}%;background:${d >= 80 ? "var(--fd-grad-success)" : "var(--fd-grad-primary)"}"></div>\n                </div>\n\n                <div class="pt-2 border-top" style="border-color:var(--fd-border-light)!important">\n                  <div style="font-size:0.72rem;color:var(--fd-text-tertiary);margin-bottom:0.75rem">\n                    <i class="bi bi-building"></i> ${t.department || "Computer Science"}\n                  </div>\n                  <div class="d-flex flex-column gap-2">\n                    <button class="btn-fd-secondary w-100 justify-content-center" style="font-size:0.78rem;padding:0.4rem" onclick="openTransferModal('${e}', '${t.name}')">\n                      <i class="bi bi-arrow-left-right"></i> Reassign Team\n                    </button>\n                    ${o ? '<button class="btn-fd-ghost w-100 justify-content-center text-muted" style="font-size:0.78rem;cursor:not-allowed" disabled title="You cannot remove yourself as group leader">\n                           <i class="bi bi-slash-circle"></i> Leader (Self)\n                         </button>' : `<button class="btn-fd-danger w-100 justify-content-center" style="font-size:0.78rem;padding:0.4rem" onclick="confirmRemoveMember('${e}', '${t.name}')">\n                           <i class="bi bi-person-x"></i> Remove Member\n                         </button>`}\n                  </div>\n                </div>\n              </div>\n            </div>\n          </div>\n        `;
      })
      .join("")));
}
function renderPendingInvitations() {
  const e = document.getElementById("invitations-table-body");
  if (!e) return;
  const t = FDState.getInvitations((e) => ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1) === e.teamId);
  0 !== t.length
    ? (e.innerHTML = t
        .map((e) => {
          const t = FDState.userName(e.sentBy);
          return `\n          <tr>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                <i class="bi bi-envelope text-accent"></i>\n                <span class="fw-semibold" style="color:var(--fd-text-primary)">${e.invitedEmail}</span>\n              </div>\n            </td>\n            <td><code class="fw-bold" style="color:var(--fd-accent)">${e.code || "ALPHA-7X9K"}</code></td>\n            <td>${t}</td>\n            <td>${formatDate(e.sentAt)}</td>\n            <td>${statusBadge(e.status || "pending")}</td>\n            <td class="text-end">\n              <button class="btn-fd-ghost" style="padding:0.25rem 0.5rem;font-size:0.75rem" onclick="resendInvite('${e.invitedEmail}')" title="Resend email">\n                <i class="bi bi-arrow-repeat"></i> Resend\n              </button>\n              <button class="btn-fd-ghost text-danger-fd" style="padding:0.25rem 0.5rem;font-size:0.75rem" onclick="revokeInvite('${e.id}', '${e.invitedEmail}')" title="Revoke invite">\n                <i class="bi bi-trash"></i> Revoke\n              </button>\n            </td>\n          </tr>\n        `;
        })
        .join(""))
    : (e.innerHTML =
        '\n          <tr>\n            <td colspan="6" class="text-center p-4 text-muted" style="font-size:0.875rem">\n              <i class="bi bi-inbox text-muted" style="font-size:1.5rem"></i>\n              <div class="mt-1">No pending invitations. Click "Invite Member" above to invite teammates.</div>\n            </td>\n          </tr>');
}
function renderTeamActivity() {
  const e = document.getElementById("team-activity-list");
  if (!e) return;
  const t = getAlphaTeam().memberIds || ["u2", "u5", "u6", "u7"],
    n = FDState.getActivityLog((e) => t.includes(e.userId)).slice(0, 10);
  0 !== n.length
    ? (e.innerHTML = n
        .map((e) => {
          const t = FDState.userName(e.userId),
            n = FDState.relativeTime(e.timestamp);
          return `\n          <div class="fd-activity-item">\n            <div class="fd-activity-icon" style="background:var(--fd-accent-light);color:var(--fd-accent)">\n              <i class="bi ${e.icon || "bi-activity"}"></i>\n            </div>\n            <div class="fd-activity-content">\n              <div class="fd-activity-text">\n                <strong>${t}</strong> ${formatActivityText(e)}\n              </div>\n              <div class="fd-activity-time"><i class="bi bi-clock"></i> ${n}</div>\n            </div>\n          </div>\n        `;
        })
        .join(""))
    : (e.innerHTML =
        '<div class="p-3 text-center text-muted" style="font-size:0.875rem">No recent activity recorded for this team.</div>');
}
function formatActivityText(e) {
  const t = e.entityTitle
    ? `<strong>"${truncate(e.entityTitle, 40)}"</strong>`
    : "";
  switch (e.action) {
    case "submitted_proposal":
      return `submitted project proposal: ${t}`;
    case "created_task":
      return `created task ${t}`;
    case "submitted_deliverable":
      return `uploaded deliverable ${t}`;
    case "completed_task":
      return `completed task ${t}`;
    case "moved_task":
      return `moved ${t} on Kanban board`;
    case "invited_member":
      return `sent invitation to ${t}`;
    case "milestone_completed":
      return `reached milestone: ${t}`;
    case "accepted_deliverable":
      return `accepted deliverable ${t}`;
    default:
      return `${e.action.replace("_", " ")} ${t}`;
  }
}
function copyInviteCode(e) {
  navigator.clipboard
    .writeText(e)
    .then(() => {
      FDToast.success(
        "Code Copied",
        `Team invite code "${e}" copied to clipboard.`,
      );
    })
    .catch(() => {
      FDToast.info("Team Code", e);
    });
}
function handleSendInvite(e) {
  e.preventDefault();
  const t = document.getElementById("invite-email"),
    n = t.value.trim();
  if (!validateEmail(t)) return;
  const i = getAlphaTeam();
  (i.memberIds || []).length >= (i.capacity || 5)
    ? FDToast.warning(
        "Capacity Limit",
        "Alpha Squad is currently at maximum capacity (5 members).",
      )
    : (FDState.addInvitation({
        teamId: ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1),
        invitedEmail: n,
        code: i.inviteCode || "ALPHA-7X9K",
        sentBy: "u2",
        status: "pending",
      }),
      FDState.addActivityLog(
        "u2",
        "invited_member",
        "user",
        "invite",
        n,
        "bi-person-plus",
        "success",
      ),
      FDToast.success(
        "Invitation Sent",
        `Invitation dispatched to ${n} (demo simulation).`,
      ),
      FDModal.close("modal-invite-member"),
      document.getElementById("form-invite-member").reset(),
      renderPendingInvitations());
}
function resendInvite(e) {
  FDToast.info(
    "Invitation Resent",
    `Reminder invitation sent to ${e} (demo only).`,
  );
}
function revokeInvite(e, t) {
  FDConfirm.show(
    "Revoke Invitation",
    `Are you sure you want to revoke the invitation for ${t}?`,
    () => {
      const n = FDState.getInvitations(),
        i = n.findIndex((t) => t.id === e);
      (-1 !== i &&
        (n.splice(i, 1),
        localStorage.setItem("flowdesk_state_v1", JSON.stringify(n))),
        FDToast.warning("Invitation Revoked", `Invite for ${t} was cancelled.`),
        renderPendingInvitations());
    },
    "warning",
  );
}
function confirmRemoveMember(e, t) {
  FDConfirm.show(
    `Remove ${t}?`,
    `Are you sure you want to remove ${t} from Alpha Squad? Any tasks assigned to ${t} will need to be reassigned.`,
    () => {
      const n = (getAlphaTeam().memberIds || []).filter((t) => t !== e);
      (FDState.updateTeam(((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1), { memberIds: n }),
        FDState.addActivityLog(
          "u2",
          "removed_member",
          "user",
          e,
          t,
          "bi-person-x",
          "danger",
        ),
        FDToast.warning(
          "Member Removed",
          `${t} has been removed from Alpha Squad.`,
        ),
        renderTeamMembers(),
        renderTeamActivity());
    },
    "danger",
  );
}
function openTransferModal(e, t) {
  ((document.getElementById("transfer-member-id").value = e),
    (document.getElementById("transfer-member-name").value = t),
    FDModal.open("modal-transfer-member"));
}
function handleTransferMember(e) {
  e.preventDefault();
  const t = document.getElementById("transfer-member-name").value,
    n = document.getElementById("transfer-target-team").options[
      document.getElementById("transfer-target-team").selectedIndex
    ].text;
  (FDToast.info(
    "Transfer Request Submitted",
    `Transfer of ${t} to ${n} submitted to Dr. Mitchell for review (demo only).`,
  ),
    FDModal.close("modal-transfer-member"),
    document.getElementById("form-transfer-member").reset());
}
document.addEventListener("DOMContentLoaded", () => {
  (renderTeamMembers(), renderPendingInvitations(), renderTeamActivity());
});
