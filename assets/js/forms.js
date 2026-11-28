function initPasswordStrength(e, r) {
  const t = document.getElementById(e),
    o = document.getElementById(r);
  t &&
    o &&
    t.addEventListener("input", () => {
      const e = t.value;
      let r = 0;
      (e.length >= 8 && r++,
        /[A-Z]/.test(e) && r++,
        /[0-9]/.test(e) && r++,
        /[^A-Za-z0-9]/.test(e) && r++,
        (o.querySelector(".fd-pw-strength-bar").className =
          "fd-pw-strength-bar " +
          (["", "weak", "fair", "good", "strong"][r] || "")));
      const i = o.querySelector(".fd-pw-strength-label");
      i &&
        ((i.textContent =
          (e && ["", "Weak", "Fair", "Good", "Strong"][r]) || ""),
        (i.style.color =
          ["", "#ef4444", "#f59e0b", "#3b82f6", "#10b981"][r] || ""));
    });
}
function initPasswordToggle(e, r) {
  const t = document.getElementById(e),
    o = document.getElementById(r);
  t &&
    o &&
    o.addEventListener("click", () => {
      const e = "text" === t.type;
      t.type = e ? "password" : "text";
      const r = o.querySelector("i");
      r && (r.className = e ? "bi bi-eye" : "bi bi-eye-slash");
    });
}
function validateRequired(e) {
  let r = !0;
  return (
    e.querySelectorAll("[required]").forEach((e) => {
      (clearError(e),
        e.value.trim() || (showError(e, "This field is required."), (r = !1)));
    }),
    r
  );
}
function validateEmail(e) {
  const r = e.value.trim();
  if (!r) return !0;
  const t = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(r);
  return (t || showError(e, "Please enter a valid email address."), t);
}
function validatePasswordMatch(e, r) {
  const t = document.getElementById(e),
    o = document.getElementById(r);
  return (
    !t ||
    !o ||
    t.value === o.value ||
    (showError(o, "Passwords do not match."), !1)
  );
}
function showError(e, r) {
  (clearError(e), (e.style.borderColor = "var(--fd-error)"));
  const t = document.createElement("div");
  ((t.className = "fd-field-error"),
    (t.style.cssText =
      "font-size:0.75rem;color:var(--fd-error);margin-top:0.25rem;display:flex;align-items:center;gap:0.25rem"),
    (t.innerHTML = `<i class="bi bi-exclamation-circle"></i> ${r}`),
    e.parentNode.appendChild(t));
}
function clearError(e) {
  e.style.borderColor = "";
  const r = e.parentNode?.querySelector(".fd-field-error");
  r && r.remove();
}
function formatFileSize(e) {
  return e < 1024
    ? e + " B"
    : e < 1048576
      ? (e / 1024).toFixed(1) + " KB"
      : e < 1073741824
        ? (e / 1048576).toFixed(1) + " MB"
        : (e / 1073741824).toFixed(2) + " GB";
}
function fileTypeIcon(e) {
  return (
    {
      pdf: { icon: "bi-file-earmark-pdf", color: "#ef4444", bg: "#fef2f2" },
      doc: { icon: "bi-file-earmark-word", color: "#3b82f6", bg: "#eff6ff" },
      docx: { icon: "bi-file-earmark-word", color: "#3b82f6", bg: "#eff6ff" },
      xls: { icon: "bi-file-earmark-excel", color: "#10b981", bg: "#ecfdf5" },
      xlsx: { icon: "bi-file-earmark-excel", color: "#10b981", bg: "#ecfdf5" },
      ppt: { icon: "bi-file-earmark-ppt", color: "#f59e0b", bg: "#fffbeb" },
      pptx: { icon: "bi-file-earmark-ppt", color: "#f59e0b", bg: "#fffbeb" },
      zip: { icon: "bi-file-earmark-zip", color: "#8b5cf6", bg: "#f5f3ff" },
      rar: { icon: "bi-file-earmark-zip", color: "#8b5cf6", bg: "#f5f3ff" },
      png: { icon: "bi-file-earmark-image", color: "#06b6d4", bg: "#ecfeff" },
      jpg: { icon: "bi-file-earmark-image", color: "#06b6d4", bg: "#ecfeff" },
      jpeg: { icon: "bi-file-earmark-image", color: "#06b6d4", bg: "#ecfeff" },
      gif: { icon: "bi-file-earmark-image", color: "#06b6d4", bg: "#ecfeff" },
      svg: { icon: "bi-file-earmark-image", color: "#06b6d4", bg: "#ecfeff" },
      js: { icon: "bi-file-earmark-code", color: "#f59e0b", bg: "#fffbeb" },
      ts: { icon: "bi-file-earmark-code", color: "#3b82f6", bg: "#eff6ff" },
      html: { icon: "bi-file-earmark-code", color: "#ef4444", bg: "#fef2f2" },
      css: { icon: "bi-file-earmark-code", color: "#6366f1", bg: "#eef2ff" },
      php: { icon: "bi-file-earmark-code", color: "#8b5cf6", bg: "#f5f3ff" },
      py: { icon: "bi-file-earmark-code", color: "#10b981", bg: "#ecfdf5" },
      sql: { icon: "bi-database", color: "#f59e0b", bg: "#fffbeb" },
      yaml: { icon: "bi-file-earmark-text", color: "#64748b", bg: "#f8fafc" },
      md: { icon: "bi-file-earmark-text", color: "#64748b", bg: "#f8fafc" },
      fig: { icon: "bi-palette", color: "#06b6d4", bg: "#ecfeff" },
      figma: { icon: "bi-palette", color: "#06b6d4", bg: "#ecfeff" },
    }[e.split(".").pop().toLowerCase()] || {
      icon: "bi-file-earmark",
      color: "#64748b",
      bg: "#f8fafc",
    }
  );
}
function formatDate(e, r = {}) {
  return e
    ? new Date(e).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        ...r,
      })
    : "—";
}
function formatDateTime(e) {
  return e
    ? new Date(e).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "—";
}
function isOverdue(e) {
  return !!e && new Date(e) < new Date();
}
function daysUntil(e) {
  if (!e) return null;
  const r = new Date(e) - new Date();
  return Math.ceil(r / 864e5);
}
function exportToCSV(e, r, t) {
  const escape = (e) => {
      if (null == e) return "";
      const r = String(e);
      return r.includes(",") || r.includes('"') || r.includes("\n")
        ? '"' + r.replace(/"/g, '""') + '"'
        : r;
    },
    o = [
      e.map(escape).join(","),
      ...r.map((e) => e.map(escape).join(",")),
    ].join("\n"),
    i = new Blob([o], { type: "text/csv;charset=utf-8;" }),
    a = URL.createObjectURL(i),
    c = document.createElement("a");
  ((c.href = a),
    (c.download = t || "export.csv"),
    c.click(),
    URL.revokeObjectURL(a),
    FDToast.success("Export Ready", `${t} downloaded successfully.`));
}
function initDropzone(e, r) {
  const t = document.getElementById(e);
  t &&
    (t.addEventListener("click", () => {
      const e = document.createElement("input");
      ((e.type = "file"),
        (e.multiple = !0),
        (e.onchange = (e) => r(Array.from(e.target.files))),
        e.click());
    }),
    t.addEventListener("dragover", (e) => {
      (e.preventDefault(), t.classList.add("drag-over"));
    }),
    t.addEventListener("dragleave", () => t.classList.remove("drag-over")),
    t.addEventListener("drop", (e) => {
      (e.preventDefault(), t.classList.remove("drag-over"));
      const o = Array.from(e.dataTransfer.files);
      o.length && r(o);
    }));
}
function priorityBadge(e) {
  const r = {
      critical: {
        cls: "danger",
        label: "Critical",
        icon: "bi-exclamation-triangle-fill",
      },
      high: { cls: "warning", label: "High", icon: "bi-arrow-up-circle-fill" },
      medium: { cls: "primary", label: "Medium", icon: "bi-dash-circle-fill" },
      low: { cls: "success", label: "Low", icon: "bi-arrow-down-circle-fill" },
    },
    t = r[e] || r.medium;
  return `<span class="fd-badge fd-badge-${t.cls} no-dot"><i class="bi ${t.icon}"></i>${t.label}</span>`;
}
function statusBadge(e) {
  const r = {
    approved: { cls: "success", label: "Approved" },
    pending: { cls: "warning", label: "Pending" },
    rejected: { cls: "danger", label: "Rejected" },
    revision: { cls: "violet", label: "Revision" },
    completed: { cls: "cyan", label: "Completed" },
    "in-progress": { cls: "primary", label: "In Progress" },
    todo: { cls: "info", label: "To Do" },
    backlog: { cls: "muted", label: "Backlog" },
    done: { cls: "success", label: "Done" },
    review: { cls: "violet", label: "In Review" },
    accepted: { cls: "success", label: "Accepted" },
    "pending-review": { cls: "warning", label: "Pending Review" },
    "revision-requested": { cls: "violet", label: "Revision Requested" },
    active: { cls: "success", label: "Active" },
    inactive: { cls: "muted", label: "Inactive" },
  }[e] || { cls: "muted", label: e };
  return `<span class="fd-badge fd-badge-${r.cls}">${r.label}</span>`;
}
function avatarHtml(e, r = "md") {
  const t = FDState.getUser(e);
  return t
    ? `<div class="fd-avatar fd-avatar-${r}" style="background:${t.avatarColor}" title="${t.name}">${t.avatar}</div>`
    : `<div class="fd-avatar fd-avatar-${r}" style="background:#64748b">?</div>`;
}
function truncate(e, r = 60) {
  return e ? (e.length > r ? e.slice(0, r) + "…" : e) : "";
}
