function renderProjectDetails() {
  const paramId = new URLSearchParams(window.location.search).get("id");
  const targetId = paramId || FDState.getCurrentUser().projectId || FDState.getProjects()[0]?.id || null;
  const project = FDState.getProject(targetId);
  const container = document.getElementById("project-content");
  if (!container) return;

  if (!project) {
    container.innerHTML =
      '<div class="fd-empty py-5"><i class="bi bi-folder-x" style="font-size:3rem;color:var(--fd-text-tertiary)"></i><div class="fd-empty-title mt-3">Project Not Found</div><div class="fd-empty-desc">The requested project could not be loaded.</div></div>';
    return;
  }

  const leader = project.leader || FDState.getUser(project.leaderId);
  const team = FDState.getTeam(project.teamId) || project.team;
  const tasks = FDState.getTasks((t) => String(t.projectId) === String(project.id));
  const doneCount = tasks.filter((t) => t.status === "done").length;

  const techHtml = (project.technologies || [])
    .map((t) => `<span class="fd-badge fd-badge-muted no-dot">${t}</span>`)
    .join(" ");

  const milestonesHtml = (project.milestones || [])
    .map(
      (m) => `
      <div class="d-flex align-items-center gap-2 mb-2">
        <i class="bi ${m.done ? "bi-check-circle-fill text-success" : "bi-circle text-muted"}"></i>
        <span style="color:var(--fd-text-primary);font-size:0.875rem">${m.title}</span>
        <span class="fd-badge fd-badge-muted ms-auto no-dot">${formatDate(m.dueDate)}</span>
      </div>`,
    )
    .join("");

  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];

  container.innerHTML = `
    <div class="row g-4">
      <div class="col-lg-8">
        <div class="fd-card p-4 mb-4">
          <div class="d-flex align-items-center justify-content-between mb-3">
            <span class="fd-badge fd-badge-info">${project.category || "General"}</span>
            ${statusBadge(project.proposalStatus)}
          </div>
          <h2 style="font-weight:800;color:var(--fd-text-primary);font-size:1.4rem;margin-bottom:0.5rem">${project.title}</h2>
          <p style="color:var(--fd-text-secondary);line-height:1.7">${project.description || "No description provided."}</p>
          <div class="d-flex flex-wrap gap-1 mt-3">${techHtml}</div>
        </div>
        <div class="fd-card p-4 mb-4">
          <div class="fd-section-title mb-3"><i class="bi bi-trophy"></i> Milestones</div>
          ${milestonesHtml || '<p class="text-muted">No milestones defined.</p>'}
        </div>
        <div class="fd-card p-4">
          <div class="fd-section-title mb-3"><i class="bi bi-list-task"></i> Tasks Summary</div>
          <div class="d-flex align-items-center justify-content-between mb-2" style="font-size:0.85rem">
            <span>Overall Task Progress</span>
            <span class="fw-bold">${doneCount}/${tasks.length} done</span>
          </div>
          <div class="fd-progress fd-progress-md">
            <div class="fd-progress-bar" style="width:${tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0}%"></div>
          </div>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="fd-card p-4 mb-4">
          <div class="fd-section-title mb-3"><i class="bi bi-people"></i> Team</div>
          <div class="d-flex align-items-center gap-3 mb-3">
            ${avatarHtml(project.leaderId, "md")}
            <div>
              <div style="font-weight:700;color:var(--fd-text-primary)">${leader?.name || "Unknown"}</div>
              <div class="fd-badge fd-badge-primary no-dot mt-1">Team Leader</div>
            </div>
          </div>
          <div class="fw-semibold mb-1" style="font-size:0.8rem;color:var(--fd-text-secondary)">${team?.name || "Unassigned Team"}</div>
          <div class="fd-avatar-group">
            ${memberIds.map((id) => avatarHtml(id, "sm")).join("")}
          </div>
        </div>
        <div class="fd-card p-4 mb-4">
          <div class="fd-section-title mb-3"><i class="bi bi-graph-up"></i> Progress</div>
          <div class="d-flex align-items-center justify-content-between mb-1" style="font-size:0.8rem">
            <span>Completion</span><span class="fw-bold">${project.progress || 0}%</span>
          </div>
          <div class="fd-progress fd-progress-md">
            <div class="fd-progress-bar" style="width:${project.progress || 0}%"></div>
          </div>
          <div class="mt-3" style="font-size:0.8rem;color:var(--fd-text-secondary)">
            <div>Start: ${project.startDate ? formatDate(project.startDate) : "Not started"}</div>
            <div>Due: ${project.dueDate ? formatDate(project.dueDate) : "TBD"}</div>
          </div>
        </div>
        <div class="fd-card p-4">
          <div class="fd-section-title mb-3"><i class="bi bi-chat-left-text"></i> Teacher Feedback</div>
          <p style="font-size:0.85rem;color:var(--fd-text-secondary);font-style:italic;line-height:1.6">
            "${project.teacherFeedback || "No feedback yet."}"
          </p>
        </div>
      </div>
    </div>`;
}

document.addEventListener("DOMContentLoaded", renderProjectDetails);
document.addEventListener("fd:synced", renderProjectDetails);
