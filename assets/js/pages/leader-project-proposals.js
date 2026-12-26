function switchTab(tabId) {
  document.querySelectorAll(".fd-tabs .fd-tab").forEach((el) => {
    el.classList.toggle("active", el.dataset.fdTab === tabId);
  });
  document.querySelectorAll(".fd-tab-content").forEach((el) => {
    el.classList.toggle("active", el.id === tabId);
  });
}

function renderMyProposals() {
  const container = document.getElementById("my-proposals-list");
  if (!container) return;

  const user = FDState.getCurrentUser();
  const team = FDState.getTeams().find((t) => String(t.leaderId) === String(user.id)) || FDState.getTeams()[0];
  const proposals = FDState.getProjects(
    (p) => String(p.leaderId) === String(user.id) || (team && String(p.teamId) === String(team.id)),
  );

  const countEl = document.getElementById("my-proposals-count");
  if (countEl) countEl.textContent = proposals.length;

  if (!proposals.length) {
    container.innerHTML = `
      <div class="fd-empty py-5 fd-card">
        <i class="bi bi-send text-muted" style="font-size:2.5rem"></i>
        <div class="fd-empty-title">No Proposals Yet</div>
        <div class="fd-empty-desc">Submit a new project proposal or adopt a topic from the catalog.</div>
      </div>`;
    return;
  }

  container.innerHTML = proposals
    .map((proj) => {
      const isApproved = proj.proposalStatus === "approved";
      const isPending = proj.proposalStatus === "pending";
      const isRevision = proj.proposalStatus === "revision";
      let grad = "primary";
      if (isApproved) grad = "success";
      else if (isPending) grad = "warning";
      else if (isRevision) grad = "violet";
      else if (proj.proposalStatus === "rejected") grad = "danger";

      const reviewerName = proj.teacher?.name || FDState.userName(proj.teacherId);
      const reviewerLabel = reviewerName && reviewerName !== "Unknown" ? reviewerName : "Faculty Supervisor";
      const techHtml = (proj.technologies || [])
        .map((t) => `<span class="fd-badge fd-badge-muted no-dot">${t}</span>`)
        .join(" ");

      return `
        <div class="card" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card);overflow:hidden">
          <div style="height:4px;background:var(--fd-grad-${grad})"></div>
          <div class="p-4">
            <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">
              <div>
                <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <h4 class="fw-bold mb-0" style="color:var(--fd-text-primary);font-size:1.25rem">${proj.title}</h4>
                  ${statusBadge(proj.proposalStatus || proj.status)}
                  ${isPending && proj.queuePosition ? `<span class="fd-queue-badge"><i class="bi bi-hourglass-split"></i> #${proj.queuePosition} in Queue</span>` : ""}
                </div>
                <div style="font-size:0.8125rem;color:var(--fd-text-tertiary)">
                  Category: <strong style="color:var(--fd-text-secondary)">${proj.category}</strong> ·
                  Submitted: <span>${formatDate(proj.submittedAt || proj.createdAt || proj.startDate)}</span> ·
                  Reviewer: <strong>${reviewerLabel}</strong>
                </div>
              </div>
              <div class="d-flex gap-2">
                ${isApproved ? `<a href="../shared/project-details.html?id=${proj.id}" class="btn-fd-primary" style="font-size:0.8125rem;padding:0.4rem 0.9rem"><i class="bi bi-box-arrow-up-right"></i> Project Workspace</a>` : ""}
                ${isRevision ? `<button class="btn-fd-primary" style="font-size:0.8125rem;padding:0.4rem 0.9rem" onclick="openReviseModal('${proj.id}')"><i class="bi bi-arrow-counterclockwise"></i> Revise &amp; Resubmit</button>` : ""}
                ${isPending ? `<button class="btn-fd-secondary text-danger-fd" style="font-size:0.8125rem;padding:0.4rem 0.9rem" onclick="confirmWithdrawProposal('${proj.id}', '${(proj.title || "").replace(/'/g, "\\'")}')"><i class="bi bi-x-circle"></i> Withdraw</button>` : ""}
              </div>
            </div>
            <p style="font-size:0.875rem;color:var(--fd-text-secondary);line-height:1.6;margin-bottom:1rem">
              ${proj.description || ""}
            </p>
            ${
              proj.objectives && proj.objectives.length
                ? `
              <div class="mb-3 p-3" style="background:var(--fd-bg-primary);border-radius:var(--fd-radius);border:1px solid var(--fd-border-light)">
                <div class="fw-semibold mb-2" style="font-size:0.8125rem;color:var(--fd-text-primary)">
                  <i class="bi bi-check2-circle text-accent"></i> Key Project Objectives:
                </div>
                <ul class="mb-0 ps-3" style="font-size:0.8125rem;color:var(--fd-text-secondary)">
                  ${proj.objectives.map((o) => `<li>${o}</li>`).join("")}
                </ul>
              </div>`
                : ""
            }
            <div class="d-flex flex-wrap align-items-center gap-1 mb-3">
              <span style="font-size:0.75rem;font-weight:600;color:var(--fd-text-tertiary);text-transform:uppercase;margin-right:0.35rem">Tech Stack:</span>
              ${techHtml || '<span class="text-muted" style="font-size:0.8rem">None specified</span>'}
            </div>
            ${
              proj.teacherFeedback
                ? `
              <div class="p-3 mb-2" style="background:${isRevision ? "var(--fd-warning-light)" : "var(--fd-success-light)"};border-left:4px solid ${isRevision ? "var(--fd-warning)" : "var(--fd-success)"};border-radius:0 var(--fd-radius) var(--fd-radius) 0">
                <div class="d-flex align-items-center gap-2 mb-1" style="font-size:0.8125rem;font-weight:700;color:${isRevision ? "#92400e" : "#065f46"}">
                  <i class="bi ${isRevision ? "bi-exclamation-circle-fill" : "bi-chat-quote-fill"}"></i>
                  <span>Teacher Feedback (${reviewerLabel})</span>
                  <span style="font-size:0.72rem;font-weight:500;opacity:0.8">${proj.approvedAt ? formatDate(proj.approvedAt) : proj.revisionRequestedAt ? formatDate(proj.revisionRequestedAt) : ""}</span>
                </div>
                <div style="font-size:0.8125rem;color:${isRevision ? "#78350f" : "#047857"};line-height:1.5;font-style:italic">
                  "${proj.teacherFeedback}"
                </div>
              </div>`
                : ""
            }
            ${
              isApproved
                ? `
              <div class="pt-2 border-top mt-3" style="border-color:var(--fd-border-light)!important">
                <div class="d-flex justify-content-between mb-1" style="font-size:0.8125rem">
                  <span style="color:var(--fd-text-secondary)">Project Execution Progress</span>
                  <strong style="color:var(--fd-text-primary)">${proj.progress || 0}% Complete</strong>
                </div>
                <div class="fd-progress fd-progress-sm">
                  <div class="fd-progress-bar" style="width:${proj.progress || 0}%"></div>
                </div>
              </div>`
                : ""
            }
          </div>
        </div>`;
    })
    .join("");
}

async function renderAvailableProjects() {
  const grid = document.getElementById("available-projects-grid");
  if (!grid) return;

  let topics = [];
  if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
    try {
      const res = await FDApi.topics.getAll();
      topics = Array.isArray(res) ? res : Array.isArray(res?.data) ? res.data : [];
    } catch (err) {
      console.warn("Could not load project topics:", err);
    }
  }

  if (!topics.length) {
    grid.innerHTML = `
      <div class="col-12">
        <div class="fd-empty py-4 fd-card">
          <i class="bi bi-journal-bookmark text-muted" style="font-size:2rem"></i>
          <div class="fd-empty-title">No Catalog Topics Available</div>
          <div class="fd-empty-desc">Use the Submit Proposal form to propose a custom topic.</div>
        </div>
      </div>`;
    return;
  }

  grid.innerHTML = topics
    .map(
      (topic) => `
      <div class="col-md-6">
        <div class="card h-100" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card);display:flex;flex-direction:column">
          <div class="p-4" style="flex:1">
            <div class="d-flex align-items-start justify-content-between gap-2 mb-2">
              <span class="fd-badge fd-badge-primary no-dot">${topic.category || "General"}</span>
              ${topic.difficulty ? `<span class="fd-badge fd-badge-muted no-dot">Difficulty: ${topic.difficulty}</span>` : ""}
            </div>
            <h5 class="fw-bold mb-2" style="color:var(--fd-text-primary);font-size:1.1rem">${topic.title}</h5>
            <p style="font-size:0.8125rem;color:var(--fd-text-secondary);line-height:1.5;margin-bottom:1rem">
              ${topic.description || ""}
            </p>
            <div class="d-flex flex-wrap gap-1 mb-3">
              ${(topic.technologies || []).map((tech) => `<span class="fd-badge fd-badge-muted no-dot">${tech}</span>`).join(" ")}
            </div>
          </div>
          <div class="p-3 border-top d-flex align-items-center justify-content-between" style="border-color:var(--fd-border-light)!important;background:var(--fd-bg-primary)">
            <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">
              <i class="bi bi-hourglass"></i> ${topic.duration || "Semester"} ${topic.sponsor ? "· Sponsor: " + topic.sponsor : ""}
            </div>
            <button class="btn-fd-primary" style="font-size:0.8rem;padding:0.4rem 0.85rem;white-space:nowrap;flex-shrink:0" onclick="adoptProject('${topic.id}', '${(topic.title || "").replace(/'/g, "\\'")}')">
              <i class="bi bi-bookmark-plus"></i> Select This Project
            </button>
          </div>
        </div>
      </div>`,
    )
    .join("");
}

async function handleProposalSubmit(event) {
  event.preventDefault();
  const form = document.getElementById("form-submit-proposal");
  if (!validateRequired(form)) return;

  const title = document.getElementById("prop-title").value.trim();
  const category = document.getElementById("prop-category").value;
  const description = document.getElementById("prop-problem").value.trim();
  const objRaw = document.getElementById("prop-objectives").value.trim();
  const techRaw = document.getElementById("prop-technologies").value.trim();
  const dueDate = document.getElementById("prop-due-date").value;

  const objectives = objRaw
    .split("\n")
    .map((s) => s.trim().replace(/^[-*•\d.]+\s*/, ""))
    .filter(Boolean);
  const technologies = techRaw
    .split(/[,;\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const user = FDState.getCurrentUser();
  const team = FDState.getTeams().find((t) => String(t.leaderId) === String(user.id)) || FDState.getTeams()[0];

  try {
    await FDState.addProject({
      title,
      description,
      category,
      leader_id: user.id,
      team_id: team?.id || null,
      technologies,
      objectives,
      dueDate: dueDate || null,
    });
    await FDState.syncFromBackend();
    FDToast.success("Proposal Submitted", "Proposal submitted — awaiting teacher review.");
    form.reset();
    renderMyProposals();
    switchTab("tab-my-proposals");
  } catch (err) {
    FDToast.error("Submission Failed", err.message || "Could not submit proposal.");
  }
}

function confirmWithdrawProposal(projectId, title) {
  FDConfirm.show(
    "Withdraw Proposal",
    `Are you sure you want to withdraw "${title}" from teacher review? This will remove it from the approval queue.`,
    async () => {
      try {
        await FDState.deleteProject(projectId);
        await FDState.syncFromBackend();
        FDToast.warning("Proposal Withdrawn", `"${title}" was removed from the review queue.`);
        renderMyProposals();
      } catch (err) {
        FDToast.error("Withdraw Failed", err.message || "Could not withdraw proposal.");
      }
    },
    "warning",
  );
}

function openReviseModal(projectId) {
  const proj = FDState.getProject(projectId);
  if (!proj) return;
  document.getElementById("revise-project-id").value = proj.id;
  document.getElementById("revise-title").value = proj.title || "";
  document.getElementById("revise-problem").value = proj.description || "";
  document.getElementById("revise-objectives").value = (proj.objectives || []).join("\n");
  document.getElementById("revise-tech").value = (proj.technologies || []).join(", ");
  document.getElementById("revise-teacher-feedback").textContent =
    proj.teacherFeedback || "Please address teacher recommendations.";
  FDModal.open("modal-revise-proposal");
}

async function handleResubmitRevision(event) {
  event.preventDefault();
  const id = document.getElementById("revise-project-id").value;
  const title = document.getElementById("revise-title").value.trim();
  const description = document.getElementById("revise-problem").value.trim();
  const objRaw = document.getElementById("revise-objectives").value.trim();
  const techRaw = document.getElementById("revise-tech").value.trim();

  const objectives = objRaw.split("\n").map((s) => s.trim()).filter(Boolean);
  const technologies = techRaw.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean);

  try {
    await FDState.updateProject(id, {
      title,
      description,
      objectives,
      technologies,
      status: "pending",
      proposalStatus: "pending",
    });
    await FDState.syncFromBackend();
    FDToast.success("Revision Resubmitted", "Revised proposal submitted — awaiting teacher review.");
    FDModal.close("modal-revise-proposal");
    renderMyProposals();
  } catch (err) {
    FDToast.error("Resubmit Failed", err.message || "Could not resubmit proposal.");
  }
}

function adoptProject(topicId, title) {
  FDConfirm.show(
    "Select Available Project",
    `Are you sure your team wants to adopt "${title}"? This will submit an adoption proposal for teacher approval.`,
    async () => {
      try {
        await FDApi.topics.adopt(topicId);
        await FDState.syncFromBackend();
        FDToast.success("Project Adopted", `Adoption request for "${title}" submitted for review.`);
        renderMyProposals();
        renderAvailableProjects();
        switchTab("tab-my-proposals");
      } catch (err) {
        FDToast.error("Adoption Failed", err.message || "Could not adopt project topic.");
      }
    },
    "info",
  );
}

function renderTeamMembersCheckboxes() {
  const container = document.getElementById("proposal-team-members-list");
  if (!container) return;
  const user = FDState.getCurrentUser();
  const team =
    FDState.getTeams().find((t) => String(t.leaderId) === String(user.id)) ||
    FDState.getTeams()[0];
  if (!team) {
    container.innerHTML = `<div class="form-check"><input class="form-check-input" type="checkbox" checked disabled><label class="form-check-label" style="font-size:0.875rem">${user.name} (Leader)</label></div>`;
    return;
  }
  const memberIds = team.memberIds || (team.members ? team.members.map((m) => m.id) : [user.id]);
  const items = memberIds
    .map((uid) => {
      const m = FDState.getUser(uid) || (team.members && team.members.find((u) => String(u.id) === String(uid)));
      if (!m) return "";
      const isLeader = String(uid) === String(team.leaderId);
      return `
        <div class="form-check mb-2">
          <input class="form-check-input" type="checkbox" id="prop-member-${m.id}" value="${m.id}" checked ${isLeader ? "disabled" : ""}>
          <label class="form-check-label" for="prop-member-${m.id}" style="font-size:0.875rem">
            ${m.name} (${isLeader ? "Leader" : m.department || "Member"})
          </label>
        </div>`;
    })
    .filter(Boolean);
  container.innerHTML = items.join("") || '<div class="text-muted" style="font-size:0.85rem">No team members found.</div>';
}

function renderAllProposalsPage() {
  renderMyProposals();
  renderAvailableProjects();
  renderTeamMembersCheckboxes();
}

document.addEventListener("DOMContentLoaded", renderAllProposalsPage);
document.addEventListener("fd:synced", renderAllProposalsPage);
