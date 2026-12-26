function renderAuditLogs() {
  const tbody = document.getElementById("audit-table-body");
  if (!tbody) return;

  const query = (document.getElementById("audit-search")?.value || "").toLowerCase().trim();
  const filter = document.getElementById("audit-filter")?.value || "all";

  let list = FDState.getAuditLogs();
  if (filter !== "all") {
    list = list.filter((log) => (log.action || "").includes(filter));
  }
  if (query) {
    list = list.filter(
      (log) =>
        (log.actor || "").toLowerCase().includes(query) ||
        (log.action || "").toLowerCase().includes(query) ||
        (log.target || "").toLowerCase().includes(query) ||
        (log.details || "").toLowerCase().includes(query),
    );
  }

  if (!list.length) {
    tbody.innerHTML =
      '<tr><td colspan="6"><div class="fd-empty py-4"><i class="bi bi-shield-check text-muted" style="font-size:2rem"></i><div class="fd-empty-title">No Audit Logs</div></div></td></tr>';
    return;
  }

  tbody.innerHTML = list
    .map((log) => {
      const action = log.action || "";
      const actionBadge = action.includes("APPROVE")
        ? `<span class="fd-badge fd-badge-success">${action}</span>`
        : action.includes("REJECT") || action.includes("DELETE")
          ? `<span class="fd-badge fd-badge-danger">${action}</span>`
          : action.includes("REVISION")
            ? `<span class="fd-badge fd-badge-warning">${action}</span>`
            : `<span class="fd-badge fd-badge-primary">${action}</span>`;

      return `
        <tr>
          <td style="font-size:0.8rem;white-space:nowrap">${formatDateTime(log.timestamp)}</td>
          <td style="font-weight:600;font-size:0.875rem">${log.actor || "System"}</td>
          <td>${actionBadge}</td>
          <td style="font-size:0.8rem;color:var(--fd-text-secondary)">${log.target || "—"}</td>
          <td style="font-size:0.8rem;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${log.details || ""}">${log.details || "—"}</td>
          <td style="font-size:0.8rem;font-family:monospace">${log.ip || "—"}</td>
        </tr>`;
    })
    .join("");
}

function exportAuditCSV() {
  const logs = FDState.getAuditLogs();
  exportToCSV(
    ["Timestamp", "Actor", "Actor ID", "Action", "Target", "Details", "IP"],
    logs.map((l) => [
      l.timestamp,
      l.actor,
      l.actorId,
      l.action,
      l.target,
      l.details || "",
      l.ip || "",
    ]),
    "flowdesk-audit-logs.csv",
  );
}

document.addEventListener("DOMContentLoaded", renderAuditLogs);
document.addEventListener("fd:synced", renderAuditLogs);
