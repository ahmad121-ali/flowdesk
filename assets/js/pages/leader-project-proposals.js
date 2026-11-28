function switchTab(e) {
  (document.querySelectorAll(".fd-tabs .fd-tab").forEach((t) => {
    t.classList.toggle("active", t.dataset.fdTab === e);
  }),
    document.querySelectorAll(".fd-tab-content").forEach((t) => {
      t.classList.toggle("active", t.id === e);
    }));
}
function renderMyProposals() {
  const e = document.getElementById("my-proposals-list");
  if (!e) return;
  const t = FDState.getProjects(
    (e) => "u2" === e.leaderId || ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1) === e.teamId || "p5" === e.id,
  );
  ((document.getElementById("my-proposals-count").textContent = t.length),
    (e.innerHTML = t
      .map((e) => {
        const t = "approved" === e.proposalStatus,
          o = "pending" === e.proposalStatus,
          i = "revision" === e.proposalStatus;
        let r = "primary";
        (t && (r = "success"),
          o && (r = "warning"),
          i && (r = "violet"),
          "rejected" === e.proposalStatus && (r = "danger"));
        const s = (e.technologies || [])
          .map(
            (e) => `<span class="fd-badge fd-badge-muted no-dot">${e}</span>`,
          )
          .join(" ");
        return `\n          <div class="card" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card);overflow:hidden">\n            <div style="height:4px;background:var(--fd-grad-${r})"></div>\n            <div class="p-4">\n              <div class="d-flex flex-wrap align-items-start justify-content-between gap-2 mb-3">\n                <div>\n                  <div class="d-flex flex-wrap align-items-center gap-2 mb-1">\n                    <h4 class="fw-bold mb-0" style="color:var(--fd-text-primary);font-size:1.25rem">${e.title}</h4>\n                    ${statusBadge(e.proposalStatus || e.status)}\n                    ${o && e.queuePosition ? `<span class="fd-queue-badge"><i class="bi bi-hourglass-split"></i> #${e.queuePosition} in Queue</span>` : ""}\n                  </div>\n                  <div style="font-size:0.8125rem;color:var(--fd-text-tertiary)">\n                    Category: <strong style="color:var(--fd-text-secondary)">${e.category}</strong> · \n                    Submitted: <span>${formatDate(e.submittedAt || e.startDate || "2024-09-01")}</span> · \n                    Reviewer: <strong>Dr. Sarah Mitchell</strong>\n                  </div>\n                </div>\n\n                <div class="d-flex gap-2">\n                  ${t ? `<a href="../shared/project-details.html?id=${e.id}" class="btn-fd-primary" style="font-size:0.8125rem;padding:0.4rem 0.9rem"><i class="bi bi-box-arrow-up-right"></i> Project Workspace</a>` : ""}\n                  ${i ? `<button class="btn-fd-primary" style="font-size:0.8125rem;padding:0.4rem 0.9rem" onclick="openReviseModal('${e.id}')"><i class="bi bi-arrow-counterclockwise"></i> Revise & Resubmit</button>` : ""}\n                  ${o ? `<button class="btn-fd-secondary text-danger-fd" style="font-size:0.8125rem;padding:0.4rem 0.9rem" onclick="confirmWithdrawProposal('${e.id}', '${e.title}')"><i class="bi bi-x-circle"></i> Withdraw</button>` : ""}\n                </div>\n              </div>\n\n              <p style="font-size:0.875rem;color:var(--fd-text-secondary);line-height:1.6;margin-bottom:1rem">\n                ${e.description}\n              </p>\n\n              \x3c!-- Objectives --\x3e\n              ${e.objectives && e.objectives.length ? `\n                <div class="mb-3 p-3" style="background:var(--fd-bg-primary);border-radius:var(--fd-radius);border:1px solid var(--fd-border-light)">\n                  <div class="fw-semibold mb-2" style="font-size:0.8125rem;color:var(--fd-text-primary)">\n                    <i class="bi bi-check2-circle text-accent"></i> Key Project Objectives:\n                  </div>\n                  <ul class="mb-0 ps-3" style="font-size:0.8125rem;color:var(--fd-text-secondary)">\n                    ${e.objectives.map((e) => `<li>${e}</li>`).join("")}\n                  </ul>\n                </div>\n              ` : ""}\n\n              \x3c!-- Technologies --\x3e\n              <div class="d-flex flex-wrap align-items-center gap-1 mb-3">\n                <span style="font-size:0.75rem;font-weight:600;color:var(--fd-text-tertiary);text-transform:uppercase;margin-right:0.35rem">Tech Stack:</span>\n                ${s}\n              </div>\n\n              \x3c!-- Teacher Feedback Box --\x3e\n              ${e.teacherFeedback ? `\n                <div class="p-3 mb-2" style="background:${i ? "var(--fd-warning-light)" : "var(--fd-success-light)"};border-left:4px solid ${i ? "var(--fd-warning)" : "var(--fd-success)"};border-radius:0 var(--fd-radius) var(--fd-radius) 0">\n                  <div class="d-flex align-items-center gap-2 mb-1" style="font-size:0.8125rem;font-weight:700;color:${i ? "#92400e" : "#065f46"}">\n                    <i class="bi ${i ? "bi-exclamation-circle-fill" : "bi-chat-quote-fill"}"></i>\n                    <span>Teacher Feedback (Dr. Sarah Mitchell)</span>\n                    <span style="font-size:0.72rem;font-weight:500;opacity:0.8">${e.approvedAt ? formatDate(e.approvedAt) : e.revisionRequestedAt ? formatDate(e.revisionRequestedAt) : ""}</span>\n                  </div>\n                  <div style="font-size:0.8125rem;color:${i ? "#78350f" : "#047857"};line-height:1.5;font-style:italic">\n                    "${e.teacherFeedback}"\n                  </div>\n                </div>\n              ` : ""}\n\n              \x3c!-- Progress bar for approved projects --\x3e\n              ${t ? `\n                <div class="pt-2 border-top mt-3" style="border-color:var(--fd-border-light)!important">\n                  <div class="d-flex justify-content-between mb-1" style="font-size:0.8125rem">\n                    <span style="color:var(--fd-text-secondary)">Project Execution Progress</span>\n                    <strong style="color:var(--fd-text-primary)">${e.progress || 0}% Complete</strong>\n                  </div>\n                  <div class="fd-progress fd-progress-sm">\n                    <div class="fd-progress-bar" style="width:${e.progress || 0}%"></div>\n                  </div>\n                </div>\n              ` : ""}\n            </div>\n          </div>\n        `;
      })
      .join("")));
}
function renderAvailableProjects() {
  const e = document.getElementById("available-projects-grid");
  e &&
    (e.innerHTML = [
      {
        id: "av1",
        title: "IoT Campus Room Occupancy & Energy Monitor",
        category: "Internet of Things",
        difficulty: "High",
        duration: "16 Weeks",
        description:
          "Deploy sensor nodes in study areas and lab rooms to track room occupancy in real time, automatically controlling lighting and HVAC systems.",
        technologies: [
          "C++",
          "MQTT",
          "ESP32",
          "Node.js",
          "InfluxDB",
          "Grafana",
        ],
        sponsor: "University Facilities Dept.",
      },
      {
        id: "av2",
        title: "Automated Academic Peer Review System",
        category: "Web Development",
        difficulty: "Medium",
        duration: "14 Weeks",
        description:
          "A double-blind peer grading system allowing students to submit code assignments, review anonymized peer solutions, and receive structured rubric feedback.",
        technologies: [
          "React",
          "Express",
          "PostgreSQL",
          "Docker",
          "TailwindCSS",
        ],
        sponsor: "CS Department Faculty",
      },
      {
        id: "av3",
        title: "Campus Lost & Found with Computer Vision",
        category: "Artificial Intelligence",
        difficulty: "High",
        duration: "16 Weeks",
        description:
          "An AI-powered mobile web application that matches found items with lost item reports using image feature extraction and semantic text similarity.",
        technologies: ["Python", "PyTorch", "OpenCV", "FastAPI", "Flutter Web"],
        sponsor: "Campus Security & Student Life",
      },
      {
        id: "av4",
        title: "Interactive Degree Audit & Schedule Planner",
        category: "Information Systems",
        difficulty: "Medium",
        duration: "12 Weeks",
        description:
          "Visual four-year academic roadmapping tool that checks prerequisites, detects course time conflicts, and optimizes graduation paths.",
        technologies: [
          "Vue.js",
          "TypeScript",
          "Node.js",
          "MongoDB",
          "Chart.js",
        ],
        sponsor: "Academic Advising Office",
      },
    ]
      .map(
        (e) =>
          `\n        <div class="col-md-6">\n          <div class="card h-100" style="background:var(--fd-bg-card);border:1px solid var(--fd-border);border-radius:var(--fd-radius-md);box-shadow:var(--fd-shadow-card);display:flex;flex-direction:column">\n            <div class="p-4" style="flex:1">\n              <div class="d-flex align-items-start justify-content-between gap-2 mb-2">\n                <span class="fd-badge fd-badge-primary no-dot">${e.category}</span>\n                <span class="fd-badge fd-badge-muted no-dot">Difficulty: ${e.difficulty}</span>\n              </div>\n              <h5 class="fw-bold mb-2" style="color:var(--fd-text-primary);font-size:1.1rem">${e.title}</h5>\n              <p style="font-size:0.8125rem;color:var(--fd-text-secondary);line-height:1.5;margin-bottom:1rem">\n                ${e.description}\n              </p>\n              <div class="d-flex flex-wrap gap-1 mb-3">\n                ${e.technologies.map((e) => `<span class="fd-badge fd-badge-muted no-dot">${e}</span>`).join(" ")}\n              </div>\n            </div>\n            <div class="p-3 border-top d-flex align-items-center justify-content-between" style="border-color:var(--fd-border-light)!important;background:var(--fd-bg-primary)">\n              <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">\n                <i class="bi bi-hourglass"></i> ${e.duration} · Sponsor: ${e.sponsor}\n              </div>\n              <button class="btn-fd-primary" style="font-size:0.8rem;padding:0.35rem 0.8rem" onclick="adoptProject('${e.title}')">\n                <i class="bi bi-bookmark-plus"></i> Select This Project\n              </button>\n            </div>\n          </div>\n        </div>\n      `,
      )
      .join(""));
}
function handleProposalSubmit(e) {
  e.preventDefault();
  const t = document.getElementById("form-submit-proposal");
  if (!validateRequired(t)) return;
  const o = document.getElementById("prop-title").value.trim(),
    i = document.getElementById("prop-category").value,
    r = document.getElementById("prop-problem").value.trim(),
    s = document.getElementById("prop-objectives").value.trim(),
    a = document.getElementById("prop-technologies").value.trim(),
    n = document.getElementById("prop-due-date").value,
    d = s
      .split("\n")
      .map((e) => e.trim().replace(/^[-*•\d.]+\s*/, ""))
      .filter(Boolean),
    l = a
      .split(/[,;\n]+/)
      .map((e) => e.trim())
      .filter(Boolean),
    c = "p" + Date.now(),
    p = {
      id: c,
      title: o,
      description: r,
      category: i,
      status: "pending",
      proposalStatus: "pending",
      leaderId: "u2",
      teamId: ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1),
      teacherId: null,
      technologies: l,
      objectives: d,
      startDate: null,
      dueDate: n,
      progress: 0,
      queuePosition: 3,
      submittedAt: new Date().toISOString().split("T")[0],
      teacherFeedback: null,
    };
  (FDState.addProject(p),
    FDState.addActivityLog(
      "u2",
      "submitted_proposal",
      "project",
      c,
      o,
      "bi-file-earmark-plus",
      "primary",
    ),
    FDState.addNotification({
      userId: "u1",
      type: "proposal",
      title: "New Proposal Submitted",
      body: `Alex Rivera submitted proposal "${o}" for Alpha Squad.`,
      link: "../admin/approvals.html",
    }),
    FDToast.success(
      "Proposal Submitted",
      "Proposal submitted — awaiting teacher review.",
    ),
    t.reset(),
    renderMyProposals(),
    switchTab("tab-my-proposals"));
}
function confirmWithdrawProposal(e, t) {
  FDConfirm.show(
    "Withdraw Proposal",
    `Are you sure you want to withdraw "${t}" from teacher review? This will remove it from the approval queue.`,
    () => {
      const o = FDState.getProjects(),
        i = o.findIndex((t) => t.id === e);
      (-1 !== i &&
        (o.splice(i, 1),
        localStorage.setItem(
          "flowdesk_state_v1",
          JSON.stringify(FDState.getProjects()),
        )),
        FDToast.warning(
          "Proposal Withdrawn",
          `"${t}" was removed from the review queue.`,
        ),
        renderMyProposals());
    },
    "warning",
  );
}
function openReviseModal(e) {
  const t = FDState.getProject(e);
  t &&
    ((document.getElementById("revise-project-id").value = t.id),
    (document.getElementById("revise-title").value = t.title),
    (document.getElementById("revise-problem").value = t.description),
    (document.getElementById("revise-objectives").value = (
      t.objectives || []
    ).join("\n")),
    (document.getElementById("revise-tech").value = (t.technologies || []).join(
      ", ",
    )),
    (document.getElementById("revise-teacher-feedback").textContent =
      t.teacherFeedback || "Please address teacher recommendations."),
    FDModal.open("modal-revise-proposal"));
}
function handleResubmitRevision(e) {
  e.preventDefault();
  const t = document.getElementById("revise-project-id").value,
    o = document.getElementById("revise-title").value.trim(),
    i = document.getElementById("revise-problem").value.trim(),
    r = document.getElementById("revise-objectives").value.trim(),
    s = document.getElementById("revise-tech").value.trim(),
    a = r
      .split("\n")
      .map((e) => e.trim())
      .filter(Boolean),
    n = s
      .split(/[,;\n]+/)
      .map((e) => e.trim())
      .filter(Boolean);
  (FDState.updateProject(t, {
    title: o,
    description: i,
    objectives: a,
    technologies: n,
    status: "pending",
    proposalStatus: "pending",
    queuePosition: 2,
    submittedAt: new Date().toISOString().split("T")[0],
  }),
    FDState.addActivityLog(
      "u2",
      "submitted_proposal",
      "project",
      t,
      o + " (Revised)",
      "bi-arrow-counterclockwise",
      "primary",
    ),
    FDToast.success(
      "Revision Resubmitted",
      "Revised proposal submitted — awaiting teacher review.",
    ),
    FDModal.close("modal-revise-proposal"),
    renderMyProposals());
}
function adoptProject(e) {
  FDConfirm.show(
    "Select Available Project",
    `Are you sure Alpha Squad wants to adopt "${e}"? This will submit an adoption proposal to Dr. Mitchell for approval.`,
    () => {
      const t = "p" + Date.now();
      (FDState.addProject({
        id: t,
        title: e,
        description: `Adopted course project: ${e}. Prepared by Alpha Squad under leader Alex Rivera.`,
        category: "Web Development",
        status: "pending",
        proposalStatus: "pending",
        leaderId: "u2",
        teamId: ((FDState.getTeams()[0] && FDState.getTeams()[0].id) || 1),
        teacherId: null,
        technologies: ["Vue.js", "TypeScript", "Node.js", "PostgreSQL"],
        objectives: [
          "Implement core features per specification",
          "Deploy prototype to university staging",
        ],
        dueDate: "2025-01-30",
        progress: 0,
        queuePosition: 2,
        submittedAt: new Date().toISOString().split("T")[0],
      }),
        FDState.addActivityLog(
          "u2",
          "submitted_proposal",
          "project",
          t,
          e,
          "bi-bookmark-check",
          "primary",
        ),
        FDToast.success(
          "Project Adopted",
          `Adoption request for "${e}" submitted to Dr. Mitchell.`,
        ),
        renderMyProposals(),
        switchTab("tab-my-proposals"));
    },
    "info",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (renderMyProposals(), renderAvailableProjects());
});
