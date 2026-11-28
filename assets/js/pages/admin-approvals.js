"teacher" !== FDState.getCurrentUser().role && FDState.switchUser("u1");
let currentTab = "pending",
  targetProjectId = null;
function renderStats() {
  const e = FDState.getProjects(),
    t = e.filter((e) => "pending" === e.proposalStatus).length,
    n = e.filter((e) => "approved" === e.proposalStatus).length,
    a = e.filter((e) => "rejected" === e.proposalStatus).length,
    o = e.filter((e) => "revision" === e.proposalStatus).length;
  ((document.getElementById("stat-pending").textContent = t),
    (document.getElementById("stat-approved").textContent = n),
    (document.getElementById("stat-rejected").textContent = a),
    (document.getElementById("stat-revision").textContent = o),
    (document.getElementById("tab-count-pending").textContent = t),
    (document.getElementById("tab-count-approved").textContent = n),
    (document.getElementById("tab-count-rejected").textContent = a),
    (document.getElementById("tab-count-revision").textContent = o),
    (document.getElementById("tab-count-all").textContent = e.length));
}
function switchTab(e) {
  ((currentTab = e),
    document.querySelectorAll(".fd-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tab === e);
    }));
  const t = document.getElementById("filter-status");
  (t && (t.value = e), renderProposalsTable());
}
function handleFiltersChange() {
  const e = document.getElementById("filter-status").value;
  (e !== currentTab && "all" !== e
    ? ((currentTab = e),
      document.querySelectorAll(".fd-tab").forEach((e) => {
        e.classList.toggle("active", e.dataset.tab === currentTab);
      }))
    : "all" === e &&
      ((currentTab = "all"),
      document.querySelectorAll(".fd-tab").forEach((e) => {
        e.classList.toggle("active", "all" === e.dataset.tab);
      })),
    renderProposalsTable());
}
function resetFilters() {
  ((document.getElementById("filter-search").value = ""),
    (document.getElementById("filter-status").value = "pending"),
    (document.getElementById("filter-category").value = "all"),
    switchTab("pending"));
}
function renderProposalsTable() {
  const e = document.getElementById("proposals-table-body");
  if (!e) return;
  const t = (document.getElementById("filter-search")?.value || "")
      .toLowerCase()
      .trim(),
    n = document.getElementById("filter-category")?.value || "all";
  let a = FDState.getProjects();
  ("all" !== currentTab &&
    (a = a.filter((e) => e.proposalStatus === currentTab)),
    "all" !== n && (a = a.filter((e) => e.category === n)),
    t &&
      (a = a.filter((e) => {
        const n = FDState.userName(e.leaderId).toLowerCase(),
          a = (FDState.getTeam(e.teamId)?.name || "").toLowerCase();
        return (
          e.title.toLowerCase().includes(t) ||
          n.includes(t) ||
          a.includes(t) ||
          e.category.toLowerCase().includes(t)
        );
      })),
    (document.getElementById("table-view-title").textContent =
      {
        pending: "Pending Proposals for Teacher Decision",
        approved: "Approved Proposals",
        rejected: "Declined Proposals",
        revision: "Proposals Awaiting Student Revisions",
        all: "All University Proposals",
      }[currentTab] || "Proposals"),
    0 !== a.length
      ? (e.innerHTML = a
          .map((e, t) => {
            const n = FDState.getUser(e.leaderId),
              a = FDState.getTeam(e.teamId),
              o = e.submittedAt || e.startDate || "2024-10-15",
              r = Math.max(1, Math.round((new Date() - new Date(o)) / 864e5)),
              s =
                "pending" === e.proposalStatus ? `${r}d in queue` : "Completed";
            let d = "";
            return (
              (d =
                "pending" === e.proposalStatus
                  ? `\n            <div class="d-flex align-items-center justify-content-end gap-1">\n              <button class="btn-fd-success btn-sm py-1 px-2" onclick="event.stopPropagation(); openApproveModal('${e.id}')" title="Approve">\n                <i class="bi bi-check-lg"></i> Approve\n              </button>\n              <button class="btn-fd-danger btn-sm py-1 px-2" onclick="event.stopPropagation(); openRejectModal('${e.id}')" title="Reject">\n                <i class="bi bi-x-lg"></i> Reject\n              </button>\n              <button class="btn-fd-warning btn-sm py-1 px-2" onclick="event.stopPropagation(); openRevisionModal('${e.id}')" title="Request Revision">\n                <i class="bi bi-arrow-repeat"></i> Revise\n              </button>\n            </div>\n          `
                  : `\n            <div class="d-flex align-items-center justify-content-end gap-1">\n              <button class="btn-fd-secondary btn-sm py-1 px-3" onclick="event.stopPropagation(); openProposalDrawer('${e.id}')">\n                <i class="bi bi-eye"></i> Details\n              </button>\n            </div>\n          `),
              `\n          <tr style="cursor:pointer" onclick="openProposalDrawer('${e.id}')">\n            <td>\n              <span class="fd-badge fd-badge-muted" style="font-family:var(--fd-font-mono)">\n                #${e.queuePosition || t + 1}\n              </span>\n            </td>\n            <td>\n              <div style="font-weight:700;color:var(--fd-text-primary);font-size:0.9rem">${e.title}</div>\n              <div class="text-muted" style="font-size:0.75rem">${truncate(e.description, 55)}</div>\n            </td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.leaderId, "xs")}\n                <span style="font-size:0.85rem">${n?.name || "Unassigned"}</span>\n              </div>\n            </td>\n            <td>\n              <span class="fd-badge fd-badge-primary">${a?.name || "No Team"}</span>\n            </td>\n            <td>\n              <span class="fd-badge fd-badge-info">${e.category}</span>\n            </td>\n            <td style="font-size:0.8rem">${formatDate(o)}</td>\n            <td style="font-size:0.8rem">\n              <span class="${"pending" === e.proposalStatus ? "text-warning-fd fw-bold" : "text-muted"}">\n                <i class="bi bi-hourglass-split"></i> ${s}\n              </span>\n            </td>\n            <td>${statusBadge(e.proposalStatus)}</td>\n            <td class="text-end" onclick="event.stopPropagation()">\n              ${d}\n            </td>\n          </tr>\n        `
            );
          })
          .join(""))
      : (e.innerHTML =
          '\n          <tr>\n            <td colspan="9">\n              <div class="fd-empty py-4">\n                <i class="bi bi-folder-x" style="font-size:2rem;color:var(--fd-text-tertiary)"></i>\n                <div class="fd-empty-title">No Proposals Found</div>\n                <div class="fd-empty-desc">No proposals match your current filter criteria.</div>\n              </div>\n            </td>\n          </tr>\n        '));
}
function renderHistoryTable() {
  const e = document.getElementById("history-table-body");
  if (!e) return;
  const t = FDState.getProjects((e) => "pending" !== e.proposalStatus);
  ((document.getElementById("history-count-badge").textContent =
    `${t.length} Records`),
    0 !== t.length
      ? (e.innerHTML = t
          .map((e) => {
            const t = FDState.getUser(e.leaderId),
              n = FDState.getTeam(e.teamId),
              a =
                e.approvedAt ||
                e.rejectedAt ||
                e.revisionRequestedAt ||
                "2024-10-18",
              o =
                e.teacherFeedback ||
                e.rejectionReason ||
                "No feedback recorded.";
            return `\n          <tr>\n            <td style="font-size:0.8rem">${formatDate(a)}</td>\n            <td>\n              <div style="font-weight:600;color:var(--fd-text-primary)">${e.title}</div>\n              <div class="text-muted" style="font-size:0.75rem">${e.category}</div>\n            </td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.leaderId, "xs")}\n                <span style="font-size:0.85rem">${t?.name || "Leader"} (${n?.name || "Team"})</span>\n              </div>\n            </td>\n            <td>${statusBadge(e.proposalStatus)}</td>\n            <td>\n              <div class="text-muted" style="font-size:0.8rem;max-width:300px;line-height:1.4">\n                "${truncate(o, 80)}"\n              </div>\n            </td>\n            <td class="text-end">\n              <button class="btn-fd-icon" onclick="openProposalDrawer('${e.id}')" title="Inspect Full Record">\n                <i class="bi bi-arrow-right"></i>\n              </button>\n            </td>\n          </tr>\n        `;
          })
          .join(""))
      : (e.innerHTML =
          '\n          <tr><td colspan="6" class="text-center text-muted py-3">No processed proposals yet.</td></tr>\n        '));
}
function openProposalDrawer(e) {
  const t = FDState.getProject(e);
  if (!t) return;
  targetProjectId = e;
  const n = FDState.getUser(t.leaderId),
    a = FDState.getTeam(t.teamId),
    o = a ? a.memberIds.map((e) => avatarHtml(e, "sm")).join("") : "",
    r = (t.technologies || [])
      .map(
        (e) =>
          `<span class="fd-badge fd-badge-muted" style="font-size:0.75rem">${e}</span>`,
      )
      .join(" "),
    s = (t.objectives || [])
      .map(
        (e) =>
          `<li class="mb-1"><i class="bi bi-check2 text-primary me-1"></i>${e}</li>`,
      )
      .join("");
  let d = "";
  ((t.teacherFeedback || t.rejectionReason) &&
    (d = `\n          <div class="p-3 mb-3 rounded border ${"approved" === t.proposalStatus ? "border-success" : "rejected" === t.proposalStatus ? "border-danger" : "border-warning"}" style="background:var(--fd-bg-primary)">\n            <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-secondary);margin-bottom:0.25rem">\n              Recorded Teacher Feedback\n            </div>\n            ${t.rejectionReason ? `<div class="text-danger fw-bold mb-1" style="font-size:0.85rem">Reason: ${t.rejectionReason}</div>` : ""}\n            <div style="font-size:0.85rem;color:var(--fd-text-primary)">"${t.teacherFeedback || ""}"</div>\n          </div>\n        `),
    (document.getElementById("drawer-body-content").innerHTML =
      `\n        <div class="d-flex align-items-center justify-content-between mb-3">\n          <span class="fd-badge fd-badge-info">${t.category}</span>\n          ${statusBadge(t.proposalStatus)}\n        </div>\n\n        <h3 style="font-weight:800;color:var(--fd-text-primary);font-size:1.25rem;margin-bottom:0.5rem">\n          ${t.title}\n        </h3>\n\n        <p style="font-size:0.875rem;color:var(--fd-text-secondary);line-height:1.6;margin-bottom:1.5rem">\n          ${t.description}\n        </p>\n\n        ${d}\n\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Team & Leadership\n          </div>\n          <div class="d-flex align-items-center justify-content-between mb-2">\n            <div class="d-flex align-items-center gap-2">\n              ${avatarHtml(t.leaderId, "md")}\n              <div>\n                <div style="font-weight:600;font-size:0.875rem;color:var(--fd-text-primary)">${n?.name || "Unassigned"}</div>\n                <div class="text-muted" style="font-size:0.75rem">Project Leader · ${n?.email || ""}</div>\n              </div>\n            </div>\n            <span class="fd-badge fd-badge-primary">${a?.name || "Team"}</span>\n          </div>\n          <div class="d-flex align-items-center gap-2 pt-2 border-top">\n            <span style="font-size:0.75rem;color:var(--fd-text-tertiary)">Assigned Members:</span>\n            <div class="fd-avatar-group">${o}</div>\n          </div>\n        </div>\n\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Target Objectives\n          </div>\n          <ul class="list-unstyled mb-0" style="font-size:0.85rem">\n            ${s || '<li class="text-muted">No explicit objectives specified.</li>'}\n          </ul>\n        </div>\n\n        <div class="fd-card p-3 mb-3">\n          <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">\n            Technologies & Frameworks\n          </div>\n          <div class="d-flex flex-wrap gap-1">\n            ${r || '<span class="text-muted">None listed</span>'}\n          </div>\n        </div>\n\n        <div class="d-flex justify-content-between text-muted pt-2" style="font-size:0.75rem">\n          <span>Submission Date: ${formatDate(t.submittedAt || t.startDate || "2024-10-15")}</span>\n          <span>Target Deadline: ${formatDate(t.dueDate || "2025-02-28")}</span>\n        </div>\n      `));
  const i = document.getElementById("drawer-footer-actions");
  "pending" === t.proposalStatus
    ? (i.innerHTML = `\n          <button type="button" class="btn-fd-secondary" onclick="closeProposalDrawer()">Close</button>\n          <div class="d-flex gap-2">\n            <button type="button" class="btn-fd-warning" onclick="openRevisionModal('${t.id}')">\n              <i class="bi bi-arrow-repeat"></i> Request Revision\n            </button>\n            <button type="button" class="btn-fd-danger" onclick="openRejectModal('${t.id}')">\n              <i class="bi bi-x-lg"></i> Reject\n            </button>\n            <button type="button" class="btn-fd-success" onclick="openApproveModal('${t.id}')">\n              <i class="bi bi-check-lg"></i> Approve\n            </button>\n          </div>\n        `)
    : (i.innerHTML = `\n          <button type="button" class="btn-fd-secondary" onclick="closeProposalDrawer()">Close</button>\n          <span class="text-muted" style="font-size:0.8rem">Decision marked: ${t.proposalStatus.toUpperCase()}</span>\n        `);
  const l = document.getElementById("drawer-proposal-details");
  (l.classList.add("open"),
    l.querySelector(".fd-drawer").classList.add("open"));
}
function closeProposalDrawer() {
  const e = document.getElementById("drawer-proposal-details");
  (e.classList.remove("open"),
    e.querySelector(".fd-drawer").classList.remove("open"));
}
function openApproveModal(e) {
  targetProjectId = e;
  const t = FDState.getProject(e);
  ((document.getElementById("approve-proj-name").textContent = t ? t.title : e),
    FDModal.open("modal-approve"));
}
function openRejectModal(e) {
  targetProjectId = e;
  const t = FDState.getProject(e);
  ((document.getElementById("reject-proj-name").textContent = t ? t.title : e),
    FDModal.open("modal-reject"));
}
function openRevisionModal(e) {
  targetProjectId = e;
  const t = FDState.getProject(e);
  ((document.getElementById("revision-proj-name").textContent = t
    ? t.title
    : e),
    FDModal.open("modal-revision"));
}
function submitApprove(e) {
  if ((e.preventDefault(), !targetProjectId)) return;
  const t = document.getElementById("approve-feedback").value.trim();
  FDState.approveProposal(targetProjectId, t)
    ? (FDToast.success(
        "Proposal Approved",
        "Project state updated and approval notification dispatched.",
      ),
      FDModal.close("modal-approve"),
      closeProposalDrawer(),
      renderStats(),
      renderProposalsTable(),
      renderHistoryTable())
    : FDToast.error("Operation Failed", "Could not approve project.");
}
function submitReject(e) {
  if ((e.preventDefault(), !targetProjectId)) return;
  const t = document.getElementById("reject-reason").value,
    n = document.getElementById("reject-feedback").value.trim();
  t && n
    ? FDState.rejectProposal(targetProjectId, n, t)
      ? (FDToast.warning(
          "Proposal Rejected",
          "Decision and rejection feedback saved.",
        ),
        FDModal.close("modal-reject"),
        closeProposalDrawer(),
        renderStats(),
        renderProposalsTable(),
        renderHistoryTable())
      : FDToast.error("Operation Failed", "Could not reject project.")
    : FDToast.error(
        "Validation Error",
        "Rejection reason and feedback are required.",
      );
}
function submitRevision(e) {
  if ((e.preventDefault(), !targetProjectId)) return;
  const t = document.getElementById("revision-feedback").value.trim();
  t
    ? FDState.requestRevision(targetProjectId, t)
      ? (FDToast.info(
          "Revision Requested",
          "Instructions dispatched to team leader.",
        ),
        FDModal.close("modal-revision"),
        closeProposalDrawer(),
        renderStats(),
        renderProposalsTable(),
        renderHistoryTable())
      : FDToast.error("Operation Failed", "Could not request revision.")
    : FDToast.error("Validation Error", "Revision instructions are required.");
}
function exportApprovalsReport() {
  const e = FDState.getProjects().map((e) => [
    e.title,
    e.category,
    FDState.userName(e.leaderId),
    FDState.getTeam(e.teamId)?.name || "N/A",
    e.proposalStatus,
    e.approvedAt || e.rejectedAt || e.revisionRequestedAt || "Pending",
    e.teacherFeedback || e.rejectionReason || "N/A",
  ]);
  exportToCSV(
    [
      "Project Title",
      "Category",
      "Leader",
      "Team",
      "Proposal Status",
      "Decision Date",
      "Teacher Feedback",
    ],
    e,
    "flowdesk-approval-decisions.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (renderStats(), renderProposalsTable(), renderHistoryTable());
});
