function getContribTeam() {
  const user = FDState.getCurrentUser();
  return (
    FDState.getTeam(user.teamId) ||
    FDState.getTeams().find((t) => String(t.leaderId) === String(user.id)) ||
    FDState.getTeams()[0] ||
    null
  );
}

function exportContribCSV() {
  const team = getContribTeam();
  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];
  const tasks = FDState.getTasks();
  const rows = memberIds.map((uid) => {
    const user = FDState.getUser(uid);
    const uTasks = tasks.filter((t) => String(t.assigneeId) === String(uid));
    const done = uTasks.filter((t) => t.status === "done").length;
    const inProg = uTasks.filter((t) => t.status === "in-progress").length;
    const overdue = uTasks.filter(
      (t) => t.status !== "done" && t.dueDate && new Date(t.dueDate) < new Date(),
    ).length;
    const pct = uTasks.length ? Math.round((done / uTasks.length) * 100) : 0;
    return [user?.name || uid, user?.role || "member", uTasks.length, done, inProg, overdue, `${pct}%`];
  });
  exportToCSV(
    ["Member", "Role", "Total Tasks", "Completed", "In Progress", "Overdue", "Completion %"],
    rows,
    "flowdesk-contributions.csv",
  );
}

function renderContributions() {
  const grid = document.getElementById("contributions-grid");
  if (!grid) return;
  const user = FDState.getCurrentUser();
  const team = getContribTeam();
  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [user.id];
  const tasks = FDState.getTasks();
  const deliverables = FDState.getDeliverables();

  grid.innerHTML = memberIds
    .map((uid) => {
      const member = FDState.getUser(uid);
      if (!member) return "";
      const uTasks = tasks.filter((t) => String(t.assigneeId) === String(uid));
      const done = uTasks.filter((t) => t.status === "done").length;
      const inProg = uTasks.filter((t) => t.status === "in-progress").length;
      const overdue = uTasks.filter(
        (t) => t.status !== "done" && t.dueDate && new Date(t.dueDate) < new Date(),
      ).length;
      const delivCount = deliverables.filter((d) => String(d.submittedBy) === String(uid)).length;
      const pct = uTasks.length ? Math.round((done / uTasks.length) * 100) : 0;
      const isLeader = String(uid) === String(team?.leaderId);

      return `
        <div class="col-md-6 col-xl-4">
          <div class="fd-card p-4 h-100">
            <div class="d-flex align-items-center gap-3 mb-3">
              ${avatarHtml(uid, "md")}
              <div>
                <div style="font-weight:700;font-size:1rem;color:var(--fd-text-primary)">${member.name}</div>
                <div>${isLeader ? '<span class="fd-badge fd-badge-primary no-dot">Team Leader</span>' : '<span class="fd-badge fd-badge-muted no-dot">Member</span>'}</div>
                <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">${member.department || "Computer Science"}</div>
              </div>
            </div>
            <div class="mb-3">
              <div class="d-flex justify-content-between mb-1" style="font-size:0.8rem">
                <span style="color:var(--fd-text-secondary)">Task Completion</span>
                <span style="font-weight:700;color:var(--fd-text-primary)">${pct}%</span>
              </div>
              <div class="fd-progress fd-progress-md">
                <div class="fd-progress-bar" style="width:${pct}%;background:${pct >= 80 ? "var(--fd-grad-success)" : "var(--fd-grad-primary)"}"></div>
              </div>
            </div>
            <div class="row g-2 text-center">
              <div class="col-4">
                <div style="font-size:1.25rem;font-weight:800;color:var(--fd-success)">${done}</div>
                <div style="font-size:0.7rem;color:var(--fd-text-tertiary)">Done</div>
              </div>
              <div class="col-4">
                <div style="font-size:1.25rem;font-weight:800;color:var(--fd-accent)">${inProg}</div>
                <div style="font-size:0.7rem;color:var(--fd-text-tertiary)">Active</div>
              </div>
              <div class="col-4">
                <div style="font-size:1.25rem;font-weight:800;color:${overdue > 0 ? "var(--fd-error)" : "var(--fd-text-tertiary)"}">${overdue}</div>
                <div style="font-size:0.7rem;color:var(--fd-text-tertiary)">Overdue</div>
              </div>
            </div>
            <div class="border-top mt-3 pt-3 d-flex align-items-center justify-content-between" style="font-size:0.8rem;color:var(--fd-text-secondary)">
              <span><i class="bi bi-upload me-1"></i>${delivCount} deliverable(s)</span>
              <span>${uTasks.length} total task(s)</span>
            </div>
          </div>
        </div>`;
    })
    .join("");
}

document.addEventListener("DOMContentLoaded", renderContributions);
document.addEventListener("fd:synced", renderContributions);
