function renderTeamStats() {
  const e = FDState.getTeams(),
    t = e.filter((e) => "active" === e.status),
    n = e.reduce((e, t) => e + (t.memberIds?.length || 0), 0),
    a = e.length ? (n / e.length).toFixed(1) : "0",
    s = FDState.getProjects(),
    d = s.length
      ? Math.round(s.reduce((e, t) => e + (t.progress || 0), 0) / s.length)
      : 0;
  ((document.getElementById("stat-total-teams").textContent = e.length),
    (document.getElementById("stat-active-teams").textContent = t.length),
    (document.getElementById("stat-avg-size").textContent = a),
    (document.getElementById("stat-completion-rate").textContent = `${d}%`));
}
function resetTeamFilters() {
  ((document.getElementById("team-search-input").value = ""),
    (document.getElementById("team-status-filter").value = "all"),
    (document.getElementById("team-capacity-filter").value = "all"),
    renderTeamsGrid());
}
function renderTeamsGrid() {
  const e = document.getElementById("teams-grid-container");
  if (!e) return;
  const t = (document.getElementById("team-search-input")?.value || "")
      .toLowerCase()
      .trim(),
    n = document.getElementById("team-status-filter")?.value || "all",
    a = document.getElementById("team-capacity-filter")?.value || "all";
  let s = FDState.getTeams();
  ("all" !== n && (s = s.filter((e) => e.status === n)),
    "all" !== a &&
      ("available" === a
        ? (s = s.filter((e) => e.memberIds.length < 4))
        : "almost" === a
          ? (s = s.filter((e) => 4 === e.memberIds.length))
          : "full" === a &&
            (s = s.filter((e) => e.memberIds.length >= (e.capacity || 5)))),
    t &&
      (s = s.filter((e) => {
        const n = FDState.userName(e.leaderId).toLowerCase();
        return (
          e.name.toLowerCase().includes(t) ||
          n.includes(t) ||
          (e.inviteCode && e.inviteCode.toLowerCase().includes(t))
        );
      })),
    0 !== s.length
      ? (e.innerHTML = s
          .map((e) => {
            const t = FDState.getUser(e.leaderId),
              n = FDState.getProject(e.activeProjectId),
              a = e.memberIds.length,
              s = e.capacity || 5,
              d = n ? n.progress : 0;
            let i = "";
            i =
              a < 4
                ? `<span class="fd-badge fd-badge-success">${a}/${s} Open Spots</span>`
                : 4 === a
                  ? `<span class="fd-badge fd-badge-warning">${a}/${s} Almost Full</span>`
                  : `<span class="fd-badge fd-badge-danger">${a}/${s} Full Capacity</span>`;
            const r = e.memberIds.map((e) => avatarHtml(e, "sm")).join(""),
              o =
                "active" === e.status
                  ? '<span class="fd-badge fd-badge-success">Active</span>'
                  : '<span class="fd-badge fd-badge-muted">Inactive</span>';
            return `\n          <div class="col-lg-6 col-xl-6">\n            <div class="fd-card p-4 h-100 d-flex flex-column justify-content-between">\n              <div>\n                \x3c!-- Header --\x3e\n                <div class="d-flex align-items-center justify-content-between mb-3">\n                  <div class="d-flex align-items-center gap-2">\n                    <div class="fd-avatar fd-avatar-md" style="background:var(--fd-grad-primary)">\n                      ${e.name.slice(0, 2).toUpperCase()}\n                    </div>\n                    <div>\n                      <h4 style="font-weight:800;color:var(--fd-text-primary);font-size:1.15rem;margin:0">${e.name}</h4>\n                      <div class="text-muted" style="font-size:0.75rem">Est. ${formatDate(e.createdAt)}</div>\n                    </div>\n                  </div>\n                  <div class="d-flex align-items-center gap-2">\n                    ${o}\n                  </div>\n                </div>\n\n                \x3c!-- Leader and Capacity Row --\x3e\n                <div class="d-flex align-items-center justify-content-between p-3 mb-3 rounded" style="background:var(--fd-bg-primary);border:1px solid var(--fd-border)">\n                  <div class="d-flex align-items-center gap-2">\n                    ${avatarHtml(e.leaderId, "sm")}\n                    <div>\n                      <div style="font-weight:600;font-size:0.85rem;color:var(--fd-text-primary)">${t?.name || "Unassigned Leader"}</div>\n                      <div class="text-muted" style="font-size:0.75rem">Team Lead</div>\n                    </div>\n                  </div>\n                  <div>${i}</div>\n                </div>\n\n                \x3c!-- Members Group --\x3e\n                <div class="mb-3">\n                  <div class="d-flex align-items-center justify-content-between mb-1" style="font-size:0.75rem">\n                    <span class="text-muted text-uppercase fw-bold">Cohort Members (${a}):</span>\n                    <span class="text-muted">${s - a} slots open</span>\n                  </div>\n                  <div class="d-flex align-items-center gap-2">\n                    <div class="fd-avatar-group">\n                      ${r || '<span class="text-muted" style="font-size:0.8rem">No members assigned yet</span>'}\n                    </div>\n                  </div>\n                </div>\n\n                \x3c!-- Active Project & Progress --\x3e\n                <div class="p-3 mb-3 rounded border" style="background:var(--fd-bg-primary)">\n                  <div class="d-flex align-items-center justify-content-between mb-1">\n                    <span style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary)">Active Project</span>\n                    <span class="fw-bold" style="font-size:0.8rem">${d}%</span>\n                  </div>\n                  <div class="fw-semibold text-truncate mb-2" style="font-size:0.9rem;color:var(--fd-text-primary)">\n                    ${n ? n.title : '<span class="text-muted">No active project assigned</span>'}\n                  </div>\n                  <div class="fd-progress">\n                    <div class="fd-progress-bar" style="width:${d}%"></div>\n                  </div>\n                </div>\n              </div>\n\n              \x3c!-- Footer with Invite Code & Actions --\x3e\n              <div class="d-flex align-items-center justify-content-between pt-3 border-top mt-2">\n                <div class="d-flex align-items-center gap-1">\n                  <code class="px-2 py-1 rounded" style="background:var(--fd-bg-primary);border:1px solid var(--fd-border);font-size:0.8rem">${e.inviteCode}</code>\n                  <button class="btn-fd-icon" style="width:28px;height:28px;font-size:0.75rem" onclick="copyInviteCode('${e.inviteCode}')" title="Copy Invite Code">\n                    <i class="bi bi-copy"></i>\n                  </button>\n                </div>\n                <button class="btn-fd-primary btn-sm py-1 px-3" onclick="openTeamDrawer('${e.id}')">\n                  <i class="bi bi-eye"></i> View Details\n                </button>\n              </div>\n            </div>\n          </div>\n        `;
          })
          .join(""))
      : (e.innerHTML =
          '\n          <div class="col-12">\n            <div class="fd-empty py-5 fd-card">\n              <i class="bi bi-people text-muted" style="font-size:2.5rem"></i>\n              <div class="fd-empty-title">No Teams Found</div>\n              <div class="fd-empty-desc">Adjust your search or filter settings to locate cohorts.</div>\n            </div>\n          </div>\n        '));
}
function copyInviteCode(e) {
  navigator.clipboard
    .writeText(e)
    .then(() => {
      FDToast.success("Code Copied", `Invite code "${e}" copied to clipboard.`);
    })
    .catch(() => {
      FDToast.info("Invite Code", e);
    });
}
function openTeamDrawer(e) {
  const t = FDState.getTeam(e);
  if (!t) return;
  const n = FDState.getUser(t.leaderId),
    a = FDState.getProject(t.activeProjectId),
    s = t.memberIds.map((e) => FDState.getUser(e)).filter(Boolean),
    d = s
      .map(
        (e) =>
          `\n        <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.85rem">\n          <div class="d-flex align-items-center gap-2">\n            ${avatarHtml(e.id, "xs")}\n            <div>\n              <div class="fw-semibold">${e.name} ${e.id === t.leaderId ? '<span class="badge bg-warning text-dark" style="font-size:0.6rem">LEAD</span>' : ""}</div>\n              <div class="text-muted" style="font-size:0.7rem">${e.email}</div>\n            </div>\n          </div>\n          <span class="fd-badge fd-badge-${"active" === e.status ? "success" : "danger"}">${e.status}</span>\n        </div>\n      `,
      )
      .join(""),
    i = (a?.milestones || [])
      .map(
        (e) =>
          `\n        <div class="d-flex align-items-center justify-content-between p-2 mb-1 rounded border" style="background:var(--fd-bg-primary);font-size:0.8rem">\n          <div class="d-flex align-items-center gap-2">\n            <i class="bi ${e.done ? "bi-check-circle-fill text-success" : "bi-circle text-muted"}"></i>\n            <span class="${e.done ? "text-decoration-line-through text-muted" : ""}">${e.title}</span>\n          </div>\n          <span class="text-muted" style="font-size:0.7rem">${formatDate(e.dueDate)}</span>\n        </div>\n      `,
      )
      .join(""),
    r = FDState.getActivityLog((e) => t.memberIds.includes(e.userId))
      .slice(0, 4)
      .map(
        (e) =>
          `\n        <div class="fd-activity-item py-1">\n          <div class="fd-activity-icon" style="width:24px;height:24px;font-size:0.7rem;background:var(--fd-accent-light);color:var(--fd-accent)">\n            <i class="bi ${e.icon || "bi-activity"}"></i>\n          </div>\n          <div class="fd-activity-content">\n            <div class="fd-activity-text" style="font-size:0.75rem">\n              <strong>${FDState.userName(e.userId)}</strong>: ${e.action?.replace(/_/g, " ")}\n            </div>\n            <div class="fd-activity-time" style="font-size:0.68rem">${FDState.relativeTime(e.timestamp)}</div>\n          </div>\n        </div>\n      `,
      )
      .join("");
  ((document.getElementById("drawer-team-content").innerHTML =
    `\n        <div class="d-flex align-items-center justify-content-between mb-3">\n          <h3 style="font-weight:800;color:var(--fd-text-primary);margin:0">${t.name}</h3>\n          <span class="fd-badge fd-badge-${"active" === t.status ? "success" : "muted"}">${t.status.toUpperCase()}</span>\n        </div>\n\n        <div class="fd-card p-3 mb-3">\n          <div class="row g-2" style="font-size:0.85rem">\n            <div class="col-6 text-muted">Invite Code:</div>\n            <div class="col-6 text-end"><code>${t.inviteCode}</code></div>\n            <div class="col-6 text-muted">Created Date:</div>\n            <div class="col-6 text-end">${formatDate(t.createdAt)}</div>\n            <div class="col-6 text-muted">Capacity Status:</div>\n            <div class="col-6 text-end fw-semibold">${t.memberIds.length} / ${t.capacity} enrolled</div>\n          </div>\n        </div>\n\n        \x3c!-- Leader Details --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Appointed Leader\n          </div>\n          <div class="d-flex align-items-center gap-3">\n            ${avatarHtml(t.leaderId, "md")}\n            <div>\n              <div class="fw-bold" style="font-size:0.9rem">${n?.name || "Unassigned"}</div>\n              <div class="text-muted" style="font-size:0.75rem">${n?.email || ""} · ${n?.phone || "No phone"}</div>\n            </div>\n          </div>\n        </div>\n\n        \x3c!-- Members Roster --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Cohort Members (${s.length})\n          </div>\n          ${d || '<div class="text-muted" style="font-size:0.85rem">No students currently in team.</div>'}\n        </div>\n\n        \x3c!-- Active Project --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Assigned Project & Milestones\n          </div>\n          ${a ? `\n            <div class="fw-bold mb-1" style="color:var(--fd-text-primary)">${a.title}</div>\n            <div class="d-flex justify-content-between mb-2" style="font-size:0.75rem">\n              <span class="text-muted">${a.category}</span>\n              <span class="fw-bold">${a.progress}% Complete</span>\n            </div>\n            <div class="fd-progress mb-3">\n              <div class="fd-progress-bar" style="width:${a.progress}%"></div>\n            </div>\n            <div style="font-size:0.75rem;font-weight:600;margin-bottom:0.25rem">Milestone Checklist:</div>\n            ${i || '<div class="text-muted" style="font-size:0.8rem">No milestones defined.</div>'}\n          ` : '<div class="text-muted" style="font-size:0.85rem">No project currently tied to this team.</div>'}\n        </div>\n\n        \x3c!-- Team Activity Log --\x3e\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Recent Team Actions\n          </div>\n          ${r || '<div class="text-muted" style="font-size:0.8rem">No recent activity logs for team members.</div>'}\n        </div>\n      `),
    (document.getElementById("drawer-team-footer").innerHTML =
      '\n        <button class="btn-fd-secondary" onclick="closeTeamDrawer()">Close</button>\n        <button class="btn-fd-primary" onclick="closeTeamDrawer(); FDModal.open(\'modal-group-assignment\');">\n          <i class="bi bi-link-45deg"></i> Reassign Project\n        </button>\n      '));
  const o = document.getElementById("drawer-team-details");
  (o.classList.add("open"),
    o.querySelector(".fd-drawer").classList.add("open"));
}
function closeTeamDrawer() {
  const e = document.getElementById("drawer-team-details");
  (e.classList.remove("open"),
    e.querySelector(".fd-drawer").classList.remove("open"));
}
function populateAssignmentModals() {
  const e = document.getElementById("assign-modal-team"),
    t = document.getElementById("assign-modal-project"),
    n = document.getElementById("new-team-leader"),
    a = FDState.getTeams(),
    s = FDState.getProjects(),
    d = FDState.getUsers((e) => "leader" === e.role);
  (e &&
    (e.innerHTML = a
      .map(
        (e) =>
          `<option value="${e.id}">${e.name} (${e.memberIds.length}/${e.capacity})</option>`,
      )
      .join("")),
    t &&
      (t.innerHTML = s
        .map(
          (e) => `<option value="${e.id}">${e.title} (${e.category})</option>`,
        )
        .join("")),
    n &&
      (n.innerHTML =
        '<option value="">None (Assign Later)</option>' +
        d
          .map(
            (e) =>
              `<option value="${e.id}">${e.name} (${e.department})</option>`,
          )
          .join("")));
}
function handleAssignProjectSubmit(e) {
  e.preventDefault();
  const t = document.getElementById("assign-modal-team").value,
    n = document.getElementById("assign-modal-project").value,
    a = FDState.getTeam(t),
    s = FDState.getProject(n);
  a &&
    s &&
    ((a.activeProjectId = n),
    (s.teamId = t),
    a.leaderId && (s.leaderId = a.leaderId),
    FDToast.success(
      "Project Assigned",
      `"${s.title}" is now active for ${a.name}.`,
    ),
    FDModal.close("modal-group-assignment"),
    renderTeamStats(),
    renderTeamsGrid());
}
function handleCreateTeamSubmit(e) {
  e.preventDefault();
  const t = document.getElementById("new-team-name").value.trim(),
    n = parseInt(document.getElementById("new-team-capacity").value, 10) || 5,
    a = document.getElementById("new-team-leader").value || null,
    s = document.getElementById("new-team-code").value.trim();
  if (!t)
    return void FDToast.error("Validation Error", "Team name is required.");
  const d =
      s ||
      t.slice(0, 4).toUpperCase() +
        "-" +
        Math.random().toString(36).substring(2, 6).toUpperCase(),
    i = {
      id: "t" + (FDState.getTeams().length + 1),
      name: t,
      leaderId: a || null,
      memberIds: a ? [a] : [],
      capacity: n,
      activeProjectId: null,
      createdAt: new Date().toISOString().split("T")[0],
      inviteCode: d,
      status: "active",
    };
  (FDState.addTeam ? FDState.addTeam(i) : null,
    FDToast.success("Team Created", `${t} created with invite code ${d}.`),
    FDModal.close("modal-create-team"),
    e.target.reset(),
    renderTeamStats(),
    renderTeamsGrid(),
    populateAssignmentModals());
}
("teacher" !== FDState.getCurrentUser().role && FDState.switchUser("u1"),
  document.addEventListener("DOMContentLoaded", () => {
    (renderTeamStats(), renderTeamsGrid(), populateAssignmentModals());
  }));
