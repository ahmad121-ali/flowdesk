function exportContribCSV() {
  const e = FDState.getTeam(FDState.getCurrentUser().teamId || "t1"),
    t = e ? e.memberIds : [],
    n = FDState.getTasks(),
    s = t.map((e) => {
      const t = FDState.getUser(e),
        s = n.filter((t) => t.assigneeId === e),
        r = s.filter((e) => "done" === e.status).length,
        d = s.filter((e) => "in-progress" === e.status).length,
        a = s.filter(
          (e) =>
            "done" !== e.status &&
            e.dueDate &&
            new Date(e.dueDate) < new Date(),
        ).length,
        i = s.length ? Math.round((r / s.length) * 100) : 0;
      return [t?.name || e, t?.role || "member", s.length, r, d, a, i + "%"];
    });
  exportToCSV(
    [
      "Member",
      "Role",
      "Total Tasks",
      "Completed",
      "In Progress",
      "Overdue",
      "Completion %",
    ],
    s,
    "flowdesk-contributions.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  const e = FDState.getCurrentUser(),
    t = FDState.getTeam(e.teamId || "t1"),
    n = t ? t.memberIds : [e.id],
    s = FDState.getTasks(),
    r = FDState.getDeliverables();
  document.getElementById("contributions-grid").innerHTML = n
    .map((e) => {
      const n = FDState.getUser(e);
      if (!n) return "";
      const d = s.filter((t) => t.assigneeId === e),
        a = d.filter((e) => "done" === e.status).length,
        i = d.filter((e) => "in-progress" === e.status).length,
        o = d.filter(
          (e) =>
            "done" !== e.status &&
            e.dueDate &&
            new Date(e.dueDate) < new Date(),
        ).length,
        l = r.filter((t) => t.submittedBy === e).length,
        v = d.length ? Math.round((a / d.length) * 100) : 0,
        c = e === t?.leaderId;
      return `\n          <div class="col-md-6 col-xl-4">\n            <div class="fd-card p-4 h-100">\n              <div class="d-flex align-items-center gap-3 mb-3">\n                ${avatarHtml(e, "md")}\n                <div>\n                  <div style="font-weight:700;font-size:1rem;color:var(--fd-text-primary)">${n.name}</div>\n                  <div>${c ? '<span class="fd-badge fd-badge-primary no-dot">Team Leader</span>' : '<span class="fd-badge fd-badge-muted no-dot">Member</span>'}</div>\n                  <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">${n.department}</div>\n                </div>\n              </div>\n              <div class="mb-3">\n                <div class="d-flex justify-content-between mb-1" style="font-size:0.8rem">\n                  <span style="color:var(--fd-text-secondary)">Task Completion</span>\n                  <span style="font-weight:700;color:var(--fd-text-primary)">${v}%</span>\n                </div>\n                <div class="fd-progress fd-progress-md">\n                  <div class="fd-progress-bar" style="width:${v}%;background:${v >= 80 ? "var(--fd-grad-success)" : "var(--fd-grad-primary)"}"></div>\n                </div>\n              </div>\n              <div class="row g-2 text-center">\n                <div class="col-4">\n                  <div style="font-size:1.25rem;font-weight:800;color:var(--fd-success)">${a}</div>\n                  <div style="font-size:0.7rem;color:var(--fd-text-tertiary)">Done</div>\n                </div>\n                <div class="col-4">\n                  <div style="font-size:1.25rem;font-weight:800;color:var(--fd-accent)">${i}</div>\n                  <div style="font-size:0.7rem;color:var(--fd-text-tertiary)">Active</div>\n                </div>\n                <div class="col-4">\n                  <div style="font-size:1.25rem;font-weight:800;color:${o > 0 ? "var(--fd-error)" : "var(--fd-text-tertiary)"}">${o}</div>\n                  <div style="font-size:0.7rem;color:var(--fd-text-tertiary)">Overdue</div>\n                </div>\n              </div>\n              <div class="border-top mt-3 pt-3 d-flex align-items-center justify-content-between" style="font-size:0.8rem;color:var(--fd-text-secondary)">\n                <span><i class="bi bi-upload me-1"></i>${l} deliverable(s)</span>\n                <span>${d.length} total task(s)</span>\n              </div>\n            </div>\n          </div>`;
    })
    .join("");
});
