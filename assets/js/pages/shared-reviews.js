function renderDeliverables() {
  const e = document.getElementById("deliverables-body"),
    t = FDState.getDeliverables();
  ((document.getElementById("deliverables-count").textContent =
    t.length + " items"),
    t.length
      ? (e.innerHTML = t
          .map((e) => {
            const t = FDState.getProject(e.projectId);
            return `\n          <tr>\n            <td>\n              <div style="font-weight:600;color:var(--fd-text-primary)">${e.title}</div>\n              <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">${truncate(e.description, 50)}</div>\n            </td>\n            <td><span class="fd-badge fd-badge-info">${t?.title || "N/A"}</span></td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.submittedBy, "xs")}\n                <span style="font-size:0.8rem">${FDState.userName(e.submittedBy)}</span>\n              </div>\n            </td>\n            <td style="font-size:0.8rem">${formatDate(e.submittedAt)}</td>\n            <td>${statusBadge(e.status)}</td>\n            <td style="font-size:0.8rem;color:var(--fd-text-secondary);max-width:200px">\n              ${e.feedback ? `"${truncate(e.feedback, 60)}"` : '<span class="text-muted">Awaiting review</span>'}\n            </td>\n            <td class="text-end">\n              <button class="btn-fd-icon" title="View" onclick="FDToast.info('Demo Mode', 'Full deliverable view coming soon.')">\n                <i class="bi bi-eye"></i>\n              </button>\n            </td>\n          </tr>`;
          })
          .join(""))
      : (e.innerHTML =
          '<tr><td colspan="7"><div class="fd-empty py-4"><div class="fd-empty-title">No Deliverables Yet</div></div></td></tr>'));
}
function handleSubmitDeliverable(e) {
  e.preventDefault();
  const t = document.getElementById("deliv-title").value.trim(),
    d = document.getElementById("deliv-desc").value.trim(),
    n = document.getElementById("deliv-file").value.trim() || "submission.zip",
    i = FDState.getCurrentUser(),
    l = i.projectId || "p1";
  (FDState.addDeliverable({
    projectId: l,
    title: t,
    description: d,
    submittedBy: i.id,
    fileName: n,
    fileUrl: "#",
  }),
    FDState.addActivityLog(
      i.id,
      "submitted_deliverable",
      "deliverable",
      "d" + Date.now(),
      t,
      "bi-upload",
      "violet",
    ),
    FDToast.success(
      "Deliverable Submitted",
      `"${t}" has been sent for teacher review.`,
    ),
    FDModal.close("modal-submit-deliverable"),
    e.target.reset(),
    renderDeliverables());
}
document.addEventListener("DOMContentLoaded", renderDeliverables);
