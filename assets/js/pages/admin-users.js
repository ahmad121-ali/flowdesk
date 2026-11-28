"teacher" !== FDState.getCurrentUser().role && FDState.switchUser("u1");
let activeDrawerUserId = null;
function renderUserStats() {
  const e = FDState.getUsers();
  ((document.getElementById("count-total").textContent = e.length),
    (document.getElementById("count-leaders").textContent = e.filter(
      (e) => "leader" === e.role,
    ).length),
    (document.getElementById("count-members").textContent = e.filter(
      (e) => "member" === e.role,
    ).length),
    (document.getElementById("count-active").textContent = e.filter(
      (e) => "active" === e.status,
    ).length),
    (document.getElementById("count-inactive").textContent = e.filter(
      (e) => "inactive" === e.status,
    ).length));
}
function resetUserFilters() {
  ((document.getElementById("user-search").value = ""),
    (document.getElementById("user-role-filter").value = "all"),
    (document.getElementById("user-status-filter").value = "all"),
    renderUsersTable());
}
function renderUsersTable() {
  const e = document.getElementById("users-table-body");
  if (!e) return;
  const t = (document.getElementById("user-search")?.value || "")
      .toLowerCase()
      .trim(),
    n = document.getElementById("user-role-filter")?.value || "all",
    s = document.getElementById("user-status-filter")?.value || "all";
  let a = FDState.getUsers();
  if (
    ("all" !== n && (a = a.filter((e) => e.role === n)),
    "all" !== s && (a = a.filter((e) => e.status === s)),
    t &&
      (a = a.filter(
        (e) =>
          e.name.toLowerCase().includes(t) ||
          e.email.toLowerCase().includes(t) ||
          (e.department && e.department.toLowerCase().includes(t)),
      )),
    0 === a.length)
  )
    return void (e.innerHTML =
      '\n          <tr>\n            <td colspan="8">\n              <div class="fd-empty py-4">\n                <i class="bi bi-people text-muted" style="font-size:2rem"></i>\n                <div class="fd-empty-title">No Users Found</div>\n                <div class="fd-empty-desc">No accounts match your current filter parameters.</div>\n              </div>\n            </td>\n          </tr>\n        ');
  const r = FDState.getTeams(),
    d = {};
  (r.forEach((e) => {
    e.memberIds.forEach((e) => {
      d[e] = (d[e] || 0) + 1;
    });
  }),
    (e.innerHTML = a
      .map((e) => {
        const t = FDState.getTeam(e.teamId),
          n = "inactive" === e.status,
          s = (d[e.id] || (e.teamId ? 1 : 0)) > 1;
        let a = "";
        a =
          "teacher" === e.role
            ? '<span class="fd-badge fd-badge-primary"><i class="bi bi-mortarboard"></i> Teacher</span>'
            : "leader" === e.role
              ? '<span class="fd-badge fd-badge-warning"><i class="bi bi-star"></i> Leader</span>'
              : '<span class="fd-badge fd-badge-violet"><i class="bi bi-person"></i> Member</span>';
        const r = n
          ? '<span class="fd-badge fd-badge-danger">Suspended</span>'
          : '<span class="fd-badge fd-badge-success">Active</span>';
        return `\n          <tr style="cursor:pointer" onclick="openUserDrawer('${e.id}')">\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.id, "sm")}\n                <div>\n                  <div style="font-weight:700;color:var(--fd-text-primary);font-size:0.875rem">\n                    ${e.name}\n                  </div>\n                  ${s ? '\n                    <span class="fd-badge fd-badge-warning py-0" style="font-size:0.65rem">\n                      <i class="bi bi-exclamation-triangle"></i> Multi-team Conflict\n                    </span>\n                  ' : ""}\n                </div>\n              </div>\n            </td>\n            <td style="font-size:0.8rem;color:var(--fd-text-secondary)">\n              ${e.email}\n            </td>\n            <td>${a}</td>\n            <td style="font-size:0.8rem">${e.department || "Computer Science"}</td>\n            <td>\n              ${t ? `<span class="fd-badge fd-badge-primary">${t.name}</span>` : '<span class="text-muted" style="font-size:0.8rem">—</span>'}\n            </td>\n            <td>${r}</td>\n            <td style="font-size:0.8rem">${formatDate(e.joined)}</td>\n            <td class="text-end" onclick="event.stopPropagation()">\n              <div class="d-flex align-items-center justify-content-end gap-1">\n                <button class="btn-fd-icon" onclick="openUserDrawer('${e.id}')" title="Inspect Dossier">\n                  <i class="bi bi-person-lines-fill"></i>\n                </button>\n                <button class="btn-fd-icon" onclick="openChangeRoleModal('${e.id}')" title="Change Role">\n                  <i class="bi bi-shield-lock"></i>\n                </button>\n                <button class="btn-fd-icon ${n ? "text-success" : "text-danger"}" onclick="toggleUserStatus('${e.id}')" title="${n ? "Activate User" : "Suspend User"}">\n                  <i class="bi ${n ? "bi-check-circle" : "bi-slash-circle"}"></i>\n                </button>\n              </div>\n            </td>\n          </tr>\n        `;
      })
      .join("")));
}
function openUserDrawer(e) {
  const t = FDState.getUser(e);
  if (!t) return;
  activeDrawerUserId = e;
  const n = FDState.getTeam(t.teamId),
    s = FDState.getProject(t.projectId),
    a = FDState.getTasks((e) => e.assigneeId === t.id),
    r = "inactive" === t.status,
    d = a
      .map(
        (e) =>
          `\n        <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.8rem">\n          <div>\n            <div class="fw-semibold text-truncate" style="max-width:260px">${e.title}</div>\n            <div class="text-muted" style="font-size:0.7rem">Due ${formatDate(e.dueDate)}</div>\n          </div>\n          <div class="d-flex align-items-center gap-1">\n            ${priorityBadge(e.priority)}\n            ${statusBadge(e.status)}\n          </div>\n        </div>\n      `,
      )
      .join("");
  ((document.getElementById("drawer-user-content").innerHTML =
    `\n        <div class="d-flex align-items-center gap-3 mb-4 p-3 rounded" style="background:var(--fd-bg-primary);border:1px solid var(--fd-border)">\n          <div class="fd-avatar fd-avatar-lg" style="background:${t.avatarColor};font-size:1.25rem">${t.avatar}</div>\n          <div>\n            <h4 style="font-weight:800;color:var(--fd-text-primary);margin-bottom:0.2rem">${t.name}</h4>\n            <div class="text-muted" style="font-size:0.8rem">${t.email}</div>\n            <div class="d-flex gap-2 mt-2">\n              <span class="fd-badge fd-badge-${"teacher" === t.role ? "primary" : "leader" === t.role ? "warning" : "violet"}">${t.role.toUpperCase()}</span>\n              <span class="fd-badge fd-badge-${r ? "danger" : "success"}">${t.status.toUpperCase()}</span>\n            </div>\n          </div>\n        </div>\n\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Academic Background & Contact\n          </div>\n          <div class="row g-2" style="font-size:0.85rem">\n            <div class="col-6 text-muted">Department:</div>\n            <div class="col-6 fw-semibold text-end">${t.department || "Computer Science"}</div>\n            <div class="col-6 text-muted">Phone:</div>\n            <div class="col-6 text-end">${t.phone || "+1 (555) 019-8234"}</div>\n            <div class="col-6 text-muted">Enrollment Date:</div>\n            <div class="col-6 text-end">${formatDate(t.joined)}</div>\n          </div>\n          ${t.bio ? `<div class="mt-3 pt-2 border-top text-muted" style="font-size:0.8rem;line-height:1.5">"${t.bio}"</div>` : ""}\n        </div>\n\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Team & Active Project\n          </div>\n          <div class="d-flex align-items-center justify-content-between mb-2">\n            <span class="text-muted" style="font-size:0.85rem">Group Assignment:</span>\n            <span class="fd-badge fd-badge-primary">${n ? n.name : "Unassigned"}</span>\n          </div>\n          <div class="d-flex align-items-center justify-content-between mb-2">\n            <span class="text-muted" style="font-size:0.85rem">Active Project:</span>\n            <span class="fw-semibold text-truncate" style="max-width:200px;font-size:0.85rem">${s ? s.title : "None assigned"}</span>\n          </div>\n        </div>\n\n        <div class="fd-card p-3 mb-3">\n          <div class="d-flex align-items-center justify-content-between mb-2">\n            <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary)">\n              Assigned Tasks (${a.length})\n            </div>\n          </div>\n          ${d || '<div class="text-muted" style="font-size:0.85rem">No individual tasks currently assigned.</div>'}\n        </div>\n      `),
    (document.getElementById("drawer-user-footer").innerHTML =
      `\n        <button class="btn-fd-secondary" onclick="closeUserDrawer()">Close</button>\n        <div class="d-flex gap-2">\n          <button class="btn-fd-secondary" onclick="openChangeRoleModal('${t.id}')">\n            <i class="bi bi-shield-lock"></i> Change Role\n          </button>\n          <button class="${r ? "btn-fd-success" : "btn-fd-danger"}" onclick="toggleUserStatus('${t.id}')">\n            <i class="bi ${r ? "bi-check2" : "bi-slash-circle"}"></i> ${r ? "Activate" : "Suspend"}\n          </button>\n        </div>\n      `));
  const i = document.getElementById("drawer-user-details");
  (i.classList.add("open"),
    i.querySelector(".fd-drawer").classList.add("open"));
}
function closeUserDrawer() {
  const e = document.getElementById("drawer-user-details");
  (e.classList.remove("open"),
    e.querySelector(".fd-drawer").classList.remove("open"));
}
function openChangeRoleModal(e) {
  const t = FDState.getUser(e);
  t &&
    ((document.getElementById("role-modal-user-id").value = t.id),
    (document.getElementById("role-modal-user-name").textContent =
      `${t.name} (${t.email})`),
    (document.getElementById("role-modal-select").value = t.role),
    FDModal.open("modal-change-role"));
}
function submitRoleChange(e) {
  e.preventDefault();
  const t = document.getElementById("role-modal-user-id").value,
    n = document.getElementById("role-modal-select").value,
    s = FDState.getUser(t);
  s &&
    ((s.role = n),
    FDToast.success(
      "Role Updated",
      `${s.name} is now designated as ${n.toUpperCase()}.`,
    ),
    FDModal.close("modal-change-role"),
    activeDrawerUserId === t && openUserDrawer(t),
    renderUserStats(),
    renderUsersTable());
}
function toggleUserStatus(e) {
  const t = FDState.getUser(e);
  if (!t) return;
  const n = "inactive" === t.status,
    s = n ? "activate" : "suspend";
  FDConfirm.show(
    (n ? "Activate" : "Suspend") + " Account",
    `Are you sure you want to ${s} the account for ${t.name}?`,
    () => {
      ((t.status = n ? "active" : "inactive"),
        FDToast.warning(
          "Account " + (n ? "Activated" : "Suspended"),
          `${t.name} account status updated to ${t.status.toUpperCase()}.`,
        ),
        activeDrawerUserId === e && openUserDrawer(e),
        renderUserStats(),
        renderUsersTable());
    },
    n ? "success" : "danger",
  );
}
function submitInviteUser(e) {
  e.preventDefault();
  const t = document.getElementById("invite-name").value.trim(),
    n = document.getElementById("invite-email").value.trim(),
    s = document.getElementById("invite-dept").value,
    a = document.getElementById("invite-role").value;
  if (!t || !n)
    return void FDToast.error(
      "Validation Error",
      "Name and email are required.",
    );
  const r = t
      .split(/\s+/)
      .map((e) => e[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
    d = [
      "linear-gradient(135deg,#6366f1,#8b5cf6)",
      "linear-gradient(135deg,#3b82f6,#06b6d4)",
      "linear-gradient(135deg,#10b981,#06b6d4)",
      "linear-gradient(135deg,#f59e0b,#ef4444)",
    ],
    i = {
      id: "u" + (FDState.getUsers().length + 1),
      name: t,
      email: n,
      role: a,
      avatar: r,
      avatarColor: d[Math.floor(Math.random() * d.length)],
      department: s,
      joined: new Date().toISOString().split("T")[0],
      status: "active",
      phone: "+1 (555) 018-9900",
      bio: "Newly enrolled student at university computing department.",
      teamId: null,
      projectId: null,
    };
  (FD_MOCK.users.push(i),
    FDToast.success(
      "User Enrolled",
      `Invitation and profile created for ${t}.`,
    ),
    FDModal.close("modal-invite-user"),
    e.target.reset(),
    renderUserStats(),
    renderUsersTable());
}
function exportUsersCSV() {
  const e = FDState.getUsers().map((e) => [
    e.id,
    e.name,
    e.email,
    e.role,
    e.department || "Computer Science",
    e.teamId || "Unassigned",
    e.status,
    e.joined,
  ]);
  exportToCSV(
    [
      "User ID",
      "Name",
      "Email",
      "Role",
      "Department",
      "Team ID",
      "Status",
      "Joined Date",
    ],
    e,
    "flowdesk-users-roster.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (renderUserStats(), renderUsersTable());
});
