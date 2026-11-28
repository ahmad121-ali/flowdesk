document.addEventListener("DOMContentLoaded", () => {
  const e = FDState.getCurrentUser(),
    t = FDState.getProjects((t) => {
      const s = FDState.getTeam(t.teamId);
      return t.leaderId === e.id || (s && s.memberIds.includes(e.id));
    }),
    s = document.getElementById("my-projects-grid");
  0 !== t.length
    ? (s.innerHTML = t
        .map((e) => {
          const t = FDState.getTeam(e.teamId);
          return `\n        <div class="col-lg-6">\n          <div class="fd-card p-4 h-100">\n            <div class="d-flex align-items-start justify-content-between mb-3">\n              <div>\n                <h4 style="font-weight:800;color:var(--fd-text-primary);font-size:1.05rem;margin-bottom:0.25rem">${e.title}</h4>\n                <span class="fd-badge fd-badge-primary">${e.category}</span>\n              </div>\n              ${statusBadge(e.proposalStatus)}\n            </div>\n            <p class="text-muted" style="font-size:0.875rem;margin-bottom:1rem">${truncate(e.description || "", 100)}</p>\n            <div class="mb-3">\n              <div class="d-flex justify-content-between mb-1" style="font-size:0.8rem"><span class="text-muted">Progress</span><span class="fw-bold">${e.progress}%</span></div>\n              <div class="fd-progress"><div class="fd-progress-bar" style="width:${e.progress}%"></div></div>\n            </div>\n            <div class="d-flex align-items-center justify-content-between" style="font-size:0.8rem">\n              <span class="text-muted">Team: ${t?.name || "N/A"}</span>\n              <span class="text-muted">Due: ${formatDate(e.dueDate)}</span>\n            </div>\n          </div>\n        </div>`;
        })
        .join(""))
    : (s.innerHTML =
        '<div class="col-12"><div class="fd-empty fd-card py-5"><i class="bi bi-folder text-muted" style="font-size:2.5rem"></i><div class="fd-empty-title">No Projects</div><div class="fd-empty-desc">You are not assigned to any projects yet.</div></div></div>');
});
