function isTeacherUser() {
  const role = FDState.getCurrentRole();
  return role === "teacher" || role === "admin";
}

function renderDeliverables() {
  const tbody = document.getElementById("deliverables-body");
  if (!tbody) return;
  const list = FDState.getDeliverables();
  const countEl = document.getElementById("deliverables-count");
  if (countEl) countEl.textContent = `${list.length} items`;

  if (!list.length) {
    tbody.innerHTML =
      '<tr><td colspan="7"><div class="fd-empty py-4"><div class="fd-empty-title">No Deliverables Yet</div></div></td></tr>';
    return;
  }

  const canReview = isTeacherUser();
  document.querySelectorAll('[data-fd-open-modal="modal-submit-deliverable"]').forEach((btn) => {
    btn.style.display = canReview ? "none" : "";
  });

  tbody.innerHTML = list
    .map((item) => {
      const proj = FDState.getProject(item.projectId);
      const projTitle = proj?.title || "N/A";
      return `
        <tr>
          <td style="max-width:170px">
            <div class="text-truncate" style="font-weight:600;color:var(--fd-text-primary)" title="${item.title}">${truncate(item.title, 28)}</div>
            <div class="text-truncate" style="font-size:0.72rem;color:var(--fd-text-tertiary)">${truncate(item.description, 32)}</div>
          </td>
          <td><span class="fd-badge fd-badge-info" title="${projTitle}" style="white-space:nowrap">${truncate(projTitle, 18)}</span></td>
          <td style="white-space:nowrap">
            <div class="d-flex align-items-center gap-1">
              ${avatarHtml(item.submittedBy, "xs")}
              <span style="font-size:0.78rem">${truncate(FDState.userName(item.submittedBy), 16)}</span>
            </div>
          </td>
          <td style="font-size:0.78rem;white-space:nowrap">${formatDate(item.submittedAt)}</td>
          <td style="white-space:nowrap">${statusBadge(item.status)}</td>
          <td class="text-truncate" style="font-size:0.78rem;color:var(--fd-text-secondary);max-width:140px" title="${item.feedback || ""}">
            ${item.feedback ? `"${truncate(item.feedback, 28)}"` : '<span class="text-muted">Awaiting review</span>'}
          </td>
          <td class="text-end" style="white-space:nowrap">
            <button class="btn-fd-secondary btn-sm py-1 px-2" onclick="openReviewModal('${item.id}')" title="${canReview ? "Review Deliverable" : "View Details"}">
              <i class="bi ${canReview ? "bi-clipboard-check" : "bi-eye"}"></i> ${canReview ? "Review" : "View"}
            </button>
          </td>
        </tr>`;
    })
    .join("");
}

function openReviewModal(id) {
  const item = FDState.getDeliverables().find((d) => String(d.id) === String(id));
  if (!item) return;

  const canReview = isTeacherUser();
  document.getElementById("review-deliv-id").value = item.id;
  document.getElementById("review-deliv-title").textContent = item.title;
  document.getElementById("review-deliv-desc").textContent = item.description || "No description provided.";
  document.getElementById("review-deliv-file").textContent = item.fileName || "submission.zip";

  const controls = document.getElementById("teacher-review-controls");
  const submitBtn = document.getElementById("review-deliv-submit-btn");
  if (controls) controls.style.display = canReview ? "" : "none";
  if (submitBtn) submitBtn.style.display = canReview ? "" : "none";

  if (canReview) {
    const statusSel = document.getElementById("review-deliv-status");
    const feedbackEl = document.getElementById("review-deliv-feedback");
    if (statusSel) {
      statusSel.value = ["accepted", "revision-requested", "rejected"].includes(item.status)
        ? item.status
        : "accepted";
    }
    if (feedbackEl) feedbackEl.value = item.feedback || "";
  }

  FDModal.open("modal-review-deliverable");
}

async function handleReviewDeliverable(event) {
  event.preventDefault();
  if (!isTeacherUser()) return;

  const id = document.getElementById("review-deliv-id").value;
  const status = document.getElementById("review-deliv-status").value;
  const feedback = document.getElementById("review-deliv-feedback").value.trim();

  if (!feedback) {
    FDToast.error("Validation Error", "Feedback is required.");
    return;
  }

  try {
    await FDState.updateDeliverable(id, { status, feedback });
    await FDState.syncFromBackend();
    FDToast.success("Review Saved", "Deliverable review and feedback updated.");
    FDModal.close("modal-review-deliverable");
    renderDeliverables();
  } catch (err) {
    FDToast.error("Review Failed", err.message || "Could not save deliverable review.");
  }
}

async function handleSubmitDeliverable(event) {
  event.preventDefault();
  const title = document.getElementById("deliv-title").value.trim();
  const description = document.getElementById("deliv-desc").value.trim();
  const fileName = document.getElementById("deliv-file").value.trim() || "submission.zip";
  const user = FDState.getCurrentUser();
  const projectId =
    user.projectId || FDState.getTeam(user.teamId)?.activeProjectId || FDState.getProjects()[0]?.id || null;

  try {
    await FDState.addDeliverable({
      projectId,
      title,
      description,
      submittedBy: user.id,
      fileName,
      fileUrl: "#",
    });
    await FDState.syncFromBackend();
    FDToast.success("Deliverable Submitted", `"${title}" has been sent for teacher review.`);
    FDModal.close("modal-submit-deliverable");
    event.target.reset();
    renderDeliverables();
  } catch (err) {
    FDToast.error("Submission Failed", err.message || "Could not submit deliverable.");
  }
}

document.addEventListener("DOMContentLoaded", renderDeliverables);
document.addEventListener("fd:synced", renderDeliverables);
