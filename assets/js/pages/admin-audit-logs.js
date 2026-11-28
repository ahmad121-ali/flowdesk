function renderAuditLogs() {
  const t = document.getElementById("audit-table-body"),
    e = (document.getElementById("audit-search")?.value || "").toLowerCase(),
    d = document.getElementById("audit-filter")?.value || "all";
  let a = FDState.getAuditLogs();
  ("all" !== d && (a = a.filter((t) => t.action.includes(d))),
    e &&
      (a = a.filter(
        (t) =>
          t.actor.toLowerCase().includes(e) ||
          t.action.toLowerCase().includes(e) ||
          t.target.toLowerCase().includes(e),
      )),
    0 !== a.length
      ? (t.innerHTML = a
          .map((t) => {
            return `\n      <tr>\n        <td style="font-size:0.8rem;white-space:nowrap">${formatDateTime(t.timestamp)}</td>\n        <td style="font-weight:600;font-size:0.875rem">${t.actor}</td>\n        <td>${((e = t.action), e.includes("APPROVE") ? '<span class="fd-badge fd-badge-success">' + e + "</span>" : e.includes("REJECT") ? '<span class="fd-badge fd-badge-danger">' + e + "</span>" : e.includes("REVISION") ? '<span class="fd-badge fd-badge-warning">' + e + "</span>" : '<span class="fd-badge fd-badge-primary">' + e + "</span>")}</td>\n        <td style="font-size:0.8rem;color:var(--fd-text-secondary)">${t.target}</td>\n        <td style="font-size:0.8rem;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${t.details || ""}">${t.details || "�"}</td>\n        <td style="font-size:0.8rem;font-family:monospace">${t.ip || "�"}</td>\n      </tr>`;
            var e;
          })
          .join(""))
      : (t.innerHTML =
          '<tr><td colspan="6"><div class="fd-empty py-4"><i class="bi bi-shield-check text-muted" style="font-size:2rem"></i><div class="fd-empty-title">No Audit Logs</div></div></td></tr>'));
}
function exportAuditCSV() {
  const t = FDState.getAuditLogs();
  (exportToCSV(
    ["Timestamp", "Actor", "Actor ID", "Action", "Target", "Details", "IP"],
    t.map((t) => [
      t.timestamp,
      t.actor,
      t.actorId,
      t.action,
      t.target,
      t.details || "",
      t.ip || "",
    ]),
    "flowdesk-audit-logs.csv",
  ),
    FDToast.success("Exported", "Audit log CSV downloaded."));
}
("teacher" !== FDState.getCurrentUser().role && FDState.switchUser("u1"),
  document.addEventListener("DOMContentLoaded", renderAuditLogs));
