function renderMyProjects() {
  const e = FDState.getCurrentUser(),
    t = FDState.getProjects((p) => {
      const s = FDState.getTeam(p.teamId);
      const memberMatch =
        s &&
        ((s.memberIds || []).some((id) => String(id) === String(e.id)) ||
          (s.members || []).some((m) => String(m.id) === String(e.id)));
      return String(p.leaderId) === String(e.id) || String(p.id) === String(e.projectId) || memberMatch;
    }),
    s = document.getElementById("my-projects-grid");
  if (!s) return;
  0 !== t.length
    ? (s.innerHTML = t
        .map((p) => {
          const team = FDState.getTeam(p.teamId) || p.team;
          return `\n        <div class="col-lg-6">\n          <div class="fd-card p-4 h-100 d-flex flex-column">\n            <div class="d-flex align-items-start justify-content-between mb-3">\n              <div>\n                <h4 style="font-weight:800;color:var(--fd-text-primary);font-size:1.05rem;margin-bottom:0.25rem"><a href="../shared/project-details.html?id=${p.id}" style="color:inherit;text-decoration:none">${p.title}</a></h4>\n                <span class="fd-badge fd-badge-primary">${p.category || "General"}</span>\n              </div>\n              ${statusBadge(p.proposalStatus || p.status)}\n            </div>\n            <p class="text-muted flex-grow-1" style="font-size:0.875rem;margin-bottom:1rem">${truncate(p.description || "", 120)}</p>\n            <div class="mb-3">\n              <div class="d-flex justify-content-between mb-1" style="font-size:0.8rem"><span class="text-muted">Progress</span><span class="fw-bold">${p.progress || 0}%</span></div>\n              <div class="fd-progress"><div class="fd-progress-bar" style="width:${p.progress || 0}%"></div></div>\n            </div>\n            <div class="d-flex align-items-center justify-content-between" style="font-size:0.8rem">\n              <span class="text-muted">Team: ${team?.name || "N/A"}</span>\n              <span class="text-muted">Due: ${formatDate(p.dueDate)}</span>\n            </div>\n          </div>\n        </div>`;
        })
        .join(""))
    : (s.innerHTML =
        '<div class="col-12"><div class="fd-empty fd-card py-5"><i class="bi bi-folder text-muted" style="font-size:2.5rem"></i><div class="fd-empty-title">No Projects</div><div class="fd-empty-desc">You are not assigned to any projects yet.</div></div></div>');
}
document.addEventListener("DOMContentLoaded", renderMyProjects);
document.addEventListener("fd:synced", renderMyProjects);
