document.addEventListener("DOMContentLoaded", () => {
  const e =
      new URLSearchParams(window.location.search).get("id") ||
      FDState.getCurrentUser().projectId ||
      "p1",
    t = FDState.getProject(e),
    s = document.getElementById("project-content");
  if (!t)
    return void (s.innerHTML =
      '<div class="fd-empty py-5"><i class="bi bi-folder-x" style="font-size:3rem;color:var(--fd-text-tertiary)"></i><div class="fd-empty-title mt-3">Project Not Found</div><div class="fd-empty-desc">The requested project could not be loaded.</div></div>');
  const d = FDState.getUser(t.leaderId),
    i = FDState.getTeam(t.teamId),
    n = FDState.getTasks((t) => t.projectId === e),
    a = n.filter((e) => "done" === e.status).length,
    l = (t.technologies || [])
      .map((e) => `<span class="fd-badge fd-badge-muted no-dot">${e}</span>`)
      .join(" "),
    r = (t.milestones || [])
      .map(
        (e) =>
          `\n        <div class="d-flex align-items-center gap-2 mb-2">\n          <i class="bi ${e.done ? "bi-check-circle-fill text-success" : "bi-circle text-muted"}"></i>\n          <span style="color:var(--fd-text-primary);font-size:0.875rem">${e.title}</span>\n          <span class="fd-badge fd-badge-muted ms-auto no-dot">${formatDate(e.dueDate)}</span>\n        </div>`,
      )
      .join("");
  s.innerHTML = `\n        <div class="row g-4">\n          <div class="col-lg-8">\n            <div class="fd-card p-4 mb-4">\n              <div class="d-flex align-items-center justify-content-between mb-3">\n                <span class="fd-badge fd-badge-info">${t.category}</span>\n                ${statusBadge(t.proposalStatus)}\n              </div>\n              <h2 style="font-weight:800;color:var(--fd-text-primary);font-size:1.4rem;margin-bottom:0.5rem">${t.title}</h2>\n              <p style="color:var(--fd-text-secondary);line-height:1.7">${t.description}</p>\n              <div class="d-flex flex-wrap gap-1 mt-3">${l}</div>\n            </div>\n            <div class="fd-card p-4 mb-4">\n              <div class="fd-section-title mb-3"><i class="bi bi-trophy"></i> Milestones</div>\n              ${r || '<p class="text-muted">No milestones defined.</p>'}\n            </div>\n            <div class="fd-card p-4">\n              <div class="fd-section-title mb-3"><i class="bi bi-list-task"></i> Tasks Summary</div>\n              <div class="d-flex align-items-center justify-content-between mb-2" style="font-size:0.85rem">\n                <span>Overall Task Progress</span>\n                <span class="fw-bold">${a}/${n.length} done</span>\n              </div>\n              <div class="fd-progress fd-progress-md">\n                <div class="fd-progress-bar" style="width:${n.length ? Math.round((a / n.length) * 100) : 0}%"></div>\n              </div>\n            </div>\n          </div>\n          <div class="col-lg-4">\n            <div class="fd-card p-4 mb-4">\n              <div class="fd-section-title mb-3"><i class="bi bi-people"></i> Team</div>\n              <div class="d-flex align-items-center gap-3 mb-3">\n                ${avatarHtml(t.leaderId, "md")}\n                <div>\n                  <div style="font-weight:700;color:var(--fd-text-primary)">${d?.name || "Unknown"}</div>\n                  <div class="fd-badge fd-badge-primary no-dot mt-1">Team Leader</div>\n                </div>\n              </div>\n              <div class="fw-semibold mb-1" style="font-size:0.8rem;color:var(--fd-text-secondary)">${i?.name || "Team"}</div>\n              <div class="fd-avatar-group">\n                ${(i?.memberIds || []).map((e) => avatarHtml(e, "sm")).join("")}\n              </div>\n            </div>\n            <div class="fd-card p-4 mb-4">\n              <div class="fd-section-title mb-3"><i class="bi bi-graph-up"></i> Progress</div>\n              <div class="d-flex align-items-center justify-content-between mb-1" style="font-size:0.8rem">\n                <span>Completion</span><span class="fw-bold">${t.progress || 0}%</span>\n              </div>\n              <div class="fd-progress fd-progress-md">\n                <div class="fd-progress-bar" style="width:${t.progress || 0}%"></div>\n              </div>\n              <div class="mt-3" style="font-size:0.8rem;color:var(--fd-text-secondary)">\n                <div>Start: ${formatDate(t.startDate) || "Not started"}</div>\n                <div>Due: ${formatDate(t.dueDate) || "TBD"}</div>\n              </div>\n            </div>\n            <div class="fd-card p-4">\n              <div class="fd-section-title mb-3"><i class="bi bi-chat-left-text"></i> Teacher Feedback</div>\n              <p style="font-size:0.85rem;color:var(--fd-text-secondary);font-style:italic;line-height:1.6">\n                "${t.teacherFeedback || "No feedback yet."}"\n              </p>\n            </div>\n          </div>\n        </div>`;
});
