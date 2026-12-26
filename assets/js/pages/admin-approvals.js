let currentTab = "pending";
let targetProjectId = null;

function renderStats() {
  const projects = FDState.getProjects();
  const pending = projects.filter((p) => p.proposalStatus === "pending").length;
  const approved = projects.filter((p) => p.proposalStatus === "approved").length;
  const rejected = projects.filter((p) => p.proposalStatus === "rejected").length;
  const revision = projects.filter((p) => p.proposalStatus === "revision").length;

  document.getElementById("stat-pending").textContent = pending;
  document.getElementById("stat-approved").textContent = approved;
  document.getElementById("stat-rejected").textContent = rejected;
  document.getElementById("stat-revision").textContent = revision;
  document.getElementById("tab-count-pending").textContent = pending;
  document.getElementById("tab-count-approved").textContent = approved;
  document.getElementById("tab-count-rejected").textContent = rejected;
  document.getElementById("tab-count-revision").textContent = revision;
  document.getElementById("tab-count-all").textContent = projects.length;
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll(".fd-tab").forEach((el) => {
    el.classList.toggle("active", el.dataset.tab === tab);
  });
  const statusFilter = document.getElementById("filter-status");
  if (statusFilter) statusFilter.value = tab;
  renderProposalsTable();
}

function handleFiltersChange() {
  const statusVal = document.getElementById("filter-status").value;
  if (statusVal !== currentTab) {
    currentTab = statusVal;
    document.querySelectorAll(".fd-tab").forEach((el) => {
      el.classList.toggle("active", el.dataset.tab === currentTab);
    });
  }
  renderProposalsTable();
}

function resetFilters() {
  document.getElementById("filter-search").value = "";
  document.getElementById("filter-status").value = "pending";
  document.getElementById("filter-category").value = "all";
  switchTab("pending");
}

function renderProposalsTable() {
  const tbody = document.getElementById("proposals-table-body");
  if (!tbody) return;

  const query = (document.getElementById("filter-search")?.value || "").toLowerCase().trim();
  const category = document.getElementById("filter-category")?.value || "all";
  let list = FDState.getProjects();

  if (currentTab !== "all") {
    list = list.filter((p) => p.proposalStatus === currentTab);
  }
  if (category !== "all") {
    list = list.filter((p) => p.category === category);
  }
  if (query) {
    list = list.filter((p) => {
      const leaderName = (p.leader?.name || FDState.userName(p.leaderId)).toLowerCase();
      const teamName = (p.team?.name || FDState.getTeam(p.teamId)?.name || "").toLowerCase();
      return (
        (p.title || "").toLowerCase().includes(query) ||
        leaderName.includes(query) ||
        teamName.includes(query) ||
        (p.category || "").toLowerCase().includes(query)
      );
    });
  }

  document.getElementById("table-view-title").textContent =
    {
      pending: "Pending Proposals for Teacher Decision",
      approved: "Approved Proposals",
      rejected: "Declined Proposals",
      revision: "Proposals Awaiting Student Revisions",
      all: "All Project Proposals",
    }[currentTab] || "Proposals";

  if (!list.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9">
          <div class="fd-empty py-4">
            <i class="bi bi-folder-x" style="font-size:2rem;color:var(--fd-text-tertiary)"></i>
            <div class="fd-empty-title">No Proposals Found</div>
            <div class="fd-empty-desc">No proposals match your current filter criteria.</div>
          </div>
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = list
    .map((proj, idx) => {
      const leader = proj.leader || FDState.getUser(proj.leaderId);
      const team = proj.team || FDState.getTeam(proj.teamId);
      const submittedDate = proj.submittedAt || proj.createdAt || proj.startDate;
      const daysInQueue = submittedDate
        ? Math.max(1, Math.round((new Date() - new Date(submittedDate)) / 86400000))
        : 0;
      const waitLabel =
        proj.proposalStatus === "pending"
          ? daysInQueue > 0
            ? `${daysInQueue}d in queue`
            : "Today"
          : "Completed";

      const actionsHtml =
        proj.proposalStatus === "pending"
          ? `
            <div class="d-flex align-items-center justify-content-end gap-1">
              <button class="btn-fd-success btn-sm py-1 px-2" onclick="event.stopPropagation(); openApproveModal('${proj.id}')" title="Approve">
                <i class="bi bi-check-lg"></i> Approve
              </button>
              <button class="btn-fd-danger btn-sm py-1 px-2" onclick="event.stopPropagation(); openRejectModal('${proj.id}')" title="Reject">
                <i class="bi bi-x-lg"></i> Reject
              </button>
              <button class="btn-fd-warning btn-sm py-1 px-2" onclick="event.stopPropagation(); openRevisionModal('${proj.id}')" title="Request Revision">
                <i class="bi bi-arrow-repeat"></i> Revise
              </button>
            </div>`
          : `
            <div class="d-flex align-items-center justify-content-end gap-1">
              <button class="btn-fd-secondary btn-sm py-1 px-3" onclick="event.stopPropagation(); openProposalDrawer('${proj.id}')">
                <i class="bi bi-eye"></i> Details
              </button>
            </div>`;

      return `
        <tr style="cursor:pointer" onclick="openProposalDrawer('${proj.id}')">
          <td>
            <span class="fd-badge fd-badge-muted" style="font-family:var(--fd-font-mono)">
              #${proj.queuePosition || idx + 1}
            </span>
          </td>
          <td>
            <div style="font-weight:700;color:var(--fd-text-primary);font-size:0.9rem">${proj.title}</div>
            <div class="text-muted" style="font-size:0.75rem">${truncate(proj.description, 55)}</div>
          </td>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${avatarHtml(proj.leaderId, "xs")}
              <span style="font-size:0.85rem">${leader?.name || "Unassigned"}</span>
            </div>
          </td>
          <td>
            <span class="fd-badge fd-badge-primary">${team?.name || "No Team"}</span>
          </td>
          <td>
            <span class="fd-badge fd-badge-info">${proj.category || "General"}</span>
          </td>
          <td style="font-size:0.8rem">${formatDate(submittedDate)}</td>
          <td style="font-size:0.8rem">
            <span class="${proj.proposalStatus === "pending" ? "text-warning-fd fw-bold" : "text-muted"}">
              <i class="bi bi-hourglass-split"></i> ${waitLabel}
            </span>
          </td>
          <td>${statusBadge(proj.proposalStatus)}</td>
          <td class="text-end" onclick="event.stopPropagation()">
            ${actionsHtml}
          </td>
        </tr>`;
    })
    .join("");
}

function renderHistoryTable() {
  const tbody = document.getElementById("history-table-body");
  if (!tbody) return;
  const processed = FDState.getProjects((p) => p.proposalStatus !== "pending");
  document.getElementById("history-count-badge").textContent = `${processed.length} Records`;

  if (!processed.length) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted py-3">No processed proposals yet.</td></tr>';
    return;
  }

  tbody.innerHTML = processed
    .map((proj) => {
      const leader = proj.leader || FDState.getUser(proj.leaderId);
      const team = proj.team || FDState.getTeam(proj.teamId);
      const decisionDate = proj.approvedAt || proj.rejectedAt || proj.revisionRequestedAt || proj.createdAt;
      const feedback = proj.teacherFeedback || proj.rejectionReason || "No feedback recorded.";
      return `
        <tr>
          <td style="font-size:0.8rem">${formatDate(decisionDate)}</td>
          <td>
            <div style="font-weight:600;color:var(--fd-text-primary)">${proj.title}</div>
            <div class="text-muted" style="font-size:0.75rem">${proj.category || "General"}</div>
          </td>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${avatarHtml(proj.leaderId, "xs")}
              <span style="font-size:0.85rem">${leader?.name || "Leader"} (${team?.name || "Team"})</span>
            </div>
          </td>
          <td>${statusBadge(proj.proposalStatus)}</td>
          <td>
            <div class="text-muted" style="font-size:0.8rem;max-width:300px;line-height:1.4">
              "${truncate(feedback, 80)}"
            </div>
          </td>
          <td class="text-end">
            <button class="btn-fd-icon" onclick="openProposalDrawer('${proj.id}')" title="Inspect Full Record">
              <i class="bi bi-arrow-right"></i>
            </button>
          </td>
        </tr>`;
    })
    .join("");
}

function openProposalDrawer(projectId) {
  const proj = FDState.getProject(projectId);
  if (!proj) return;
  targetProjectId = proj.id;

  const leader = proj.leader || FDState.getUser(proj.leaderId);
  const team = FDState.getTeam(proj.teamId) || proj.team;
  const memberIds = team ? team.memberIds || (team.members ? team.members.map((m) => m.id) : []) : [];
  const membersHtml = memberIds
    .map((m) => avatarHtml(typeof m === "object" && m !== null ? m.id : m, "sm"))
    .join("");
  const techHtml = (proj.technologies || [])
    .map((t) => `<span class="fd-badge fd-badge-muted" style="font-size:0.75rem">${t}</span>`)
    .join(" ");
  const objHtml = (proj.objectives || [])
    .map((o) => `<li class="mb-1"><i class="bi bi-check2 text-primary me-1"></i>${o}</li>`)
    .join("");

  let feedbackHtml = "";
  if (proj.teacherFeedback || proj.rejectionReason) {
    const borderClass =
      proj.proposalStatus === "approved"
        ? "border-success"
        : proj.proposalStatus === "rejected"
          ? "border-danger"
          : "border-warning";
    feedbackHtml = `
      <div class="p-3 mb-3 rounded border ${borderClass}" style="background:var(--fd-bg-primary)">
        <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-secondary);margin-bottom:0.25rem">
          Recorded Teacher Feedback
        </div>
        ${proj.rejectionReason ? `<div class="text-danger fw-bold mb-1" style="font-size:0.85rem">Reason: ${proj.rejectionReason}</div>` : ""}
        <div style="font-size:0.85rem;color:var(--fd-text-primary)">"${proj.teacherFeedback || ""}"</div>
      </div>`;
  }

  document.getElementById("drawer-body-content").innerHTML = `
    <div class="d-flex align-items-center justify-content-between mb-3">
      <span class="fd-badge fd-badge-info">${proj.category || "General"}</span>
      ${statusBadge(proj.proposalStatus)}
    </div>
    <h3 style="font-weight:800;color:var(--fd-text-primary);font-size:1.25rem;margin-bottom:0.5rem">${proj.title}</h3>
    <p style="font-size:0.875rem;color:var(--fd-text-secondary);line-height:1.6;margin-bottom:1.5rem">${proj.description || "No description provided."}</p>
    ${feedbackHtml}
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Team & Leadership
      </div>
      <div class="d-flex align-items-center justify-content-between mb-2">
        <div class="d-flex align-items-center gap-2">
          ${avatarHtml(proj.leaderId, "md")}
          <div>
            <div style="font-weight:600;font-size:0.875rem;color:var(--fd-text-primary)">${leader?.name || "Unassigned"}</div>
            <div class="text-muted" style="font-size:0.75rem">Project Leader · ${leader?.email || ""}</div>
          </div>
        </div>
        <span class="fd-badge fd-badge-primary">${team?.name || "No Team"}</span>
      </div>
      <div class="d-flex align-items-center gap-2 pt-2 border-top">
        <span style="font-size:0.75rem;color:var(--fd-text-tertiary)">Assigned Members:</span>
        <div class="fd-avatar-group">${membersHtml || '<span class="text-muted" style="font-size:0.75rem">None</span>'}</div>
      </div>
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Target Objectives
      </div>
      <ul class="list-unstyled mb-0" style="font-size:0.85rem">
        ${objHtml || '<li class="text-muted">No explicit objectives specified.</li>'}
      </ul>
    </div>
    <div class="fd-card p-3 mb-3">
      <div style="font-size:0.75rem;font-weight:700;text-transform:uppercase;color:var(--fd-text-tertiary);margin-bottom:0.5rem">
        Technologies & Frameworks
      </div>
      <div class="d-flex flex-wrap gap-1">
        ${techHtml || '<span class="text-muted">None listed</span>'}
      </div>
    </div>
    <div class="d-flex justify-content-between text-muted pt-2" style="font-size:0.75rem">
      <span>Submission Date: ${formatDate(proj.submittedAt || proj.createdAt || proj.startDate)}</span>
      <span>Target Deadline: ${proj.dueDate ? formatDate(proj.dueDate) : "TBD"}</span>
    </div>`;

  const footer = document.getElementById("drawer-footer-actions");
  footer.innerHTML =
    proj.proposalStatus === "pending"
      ? `
        <button type="button" class="btn-fd-secondary" onclick="closeProposalDrawer()">Close</button>
        <div class="d-flex gap-2">
          <button type="button" class="btn-fd-warning" onclick="openRevisionModal('${proj.id}')">
            <i class="bi bi-arrow-repeat"></i> Request Revision
          </button>
          <button type="button" class="btn-fd-danger" onclick="openRejectModal('${proj.id}')">
            <i class="bi bi-x-lg"></i> Reject
          </button>
          <button type="button" class="btn-fd-success" onclick="openApproveModal('${proj.id}')">
            <i class="bi bi-check-lg"></i> Approve
          </button>
        </div>`
      : `
        <button type="button" class="btn-fd-secondary" onclick="closeProposalDrawer()">Close</button>
        <span class="text-muted" style="font-size:0.8rem">Decision marked: ${proj.proposalStatus.toUpperCase()}</span>`;

  const drawerOverlay = document.getElementById("drawer-proposal-details");
  drawerOverlay.classList.add("open");
  drawerOverlay.querySelector(".fd-drawer").classList.add("open");
}

function closeProposalDrawer() {
  const drawerOverlay = document.getElementById("drawer-proposal-details");
  if (!drawerOverlay) return;
  drawerOverlay.classList.remove("open");
  drawerOverlay.querySelector(".fd-drawer").classList.remove("open");
}

function openApproveModal(projectId) {
  const proj = FDState.getProject(projectId);
  targetProjectId = proj ? proj.id : projectId;
  document.getElementById("approve-proj-name").textContent = proj ? proj.title : projectId;
  document.getElementById("approve-feedback").value = "";
  FDModal.open("modal-approve");
}

function openRejectModal(projectId) {
  const proj = FDState.getProject(projectId);
  targetProjectId = proj ? proj.id : projectId;
  document.getElementById("reject-proj-name").textContent = proj ? proj.title : projectId;
  document.getElementById("reject-reason").value = "";
  document.getElementById("reject-feedback").value = "";
  FDModal.open("modal-reject");
}

function openRevisionModal(projectId) {
  const proj = FDState.getProject(projectId);
  targetProjectId = proj ? proj.id : projectId;
  document.getElementById("revision-proj-name").textContent = proj ? proj.title : projectId;
  document.getElementById("revision-feedback").value = "";
  FDModal.open("modal-revision");
}

async function submitApprove(event) {
  event.preventDefault();
  if (!targetProjectId) return;
  const feedback = document.getElementById("approve-feedback").value.trim();
  if (!feedback) {
    FDToast.error("Validation Error", "Evaluation feedback is required.");
    return;
  }
  try {
    const ok = await FDState.approveProposal(targetProjectId, feedback);
    if (!ok) throw new Error("Could not approve project.");
    await FDState.syncFromBackend();
    FDToast.success("Proposal Approved", "Project state updated and approval notification dispatched.");
    FDModal.close("modal-approve");
    closeProposalDrawer();
    renderAllApprovals();
  } catch (err) {
    FDToast.error("Operation Failed", err.message || "Could not approve project.");
  }
}

async function submitReject(event) {
  event.preventDefault();
  if (!targetProjectId) return;
  const reason = document.getElementById("reject-reason").value;
  const feedback = document.getElementById("reject-feedback").value.trim();
  if (!reason || !feedback) {
    FDToast.error("Validation Error", "Rejection reason and feedback are required.");
    return;
  }
  try {
    const ok = await FDState.rejectProposal(targetProjectId, feedback, reason);
    if (!ok) throw new Error("Could not reject project.");
    await FDState.syncFromBackend();
    FDToast.warning("Proposal Rejected", "Decision and rejection feedback saved.");
    FDModal.close("modal-reject");
    closeProposalDrawer();
    renderAllApprovals();
  } catch (err) {
    FDToast.error("Operation Failed", err.message || "Could not reject project.");
  }
}

async function submitRevision(event) {
  event.preventDefault();
  if (!targetProjectId) return;
  const feedback = document.getElementById("revision-feedback").value.trim();
  if (!feedback) {
    FDToast.error("Validation Error", "Revision instructions are required.");
    return;
  }
  try {
    const ok = await FDState.requestRevision(targetProjectId, feedback);
    if (!ok) throw new Error("Could not request revision.");
    await FDState.syncFromBackend();
    FDToast.info("Revision Requested", "Instructions dispatched to team leader.");
    FDModal.close("modal-revision");
    closeProposalDrawer();
    renderAllApprovals();
  } catch (err) {
    FDToast.error("Operation Failed", err.message || "Could not request revision.");
  }
}

function exportApprovalsReport() {
  const rows = FDState.getProjects().map((p) => [
    p.title,
    p.category,
    p.leader?.name || FDState.userName(p.leaderId),
    p.team?.name || FDState.getTeam(p.teamId)?.name || "N/A",
    p.proposalStatus,
    p.approvedAt || p.rejectedAt || p.revisionRequestedAt || "Pending",
    p.teacherFeedback || p.rejectionReason || "N/A",
  ]);
  exportToCSV(
    ["Project Title", "Category", "Leader", "Team", "Proposal Status", "Decision Date", "Teacher Feedback"],
    rows,
    "flowdesk-approval-decisions.csv",
  );
}

function renderAllApprovals() {
  renderStats();
  renderProposalsTable();
  renderHistoryTable();
}

document.addEventListener("DOMContentLoaded", renderAllApprovals);
document.addEventListener("fd:synced", renderAllApprovals);
