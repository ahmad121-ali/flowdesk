function renderFilesTable() {
  const tbody = document.getElementById("files-table-body");
  if (!tbody) return;
  const files = FDState.getFiles();
  const countBadge = document.getElementById("files-count-badge");
  if (countBadge) countBadge.textContent = `${files.length} files`;

  if (!files.length) {
    tbody.innerHTML =
      '<tr><td colspan="7"><div class="fd-empty py-4"><i class="bi bi-folder-x" style="font-size:2rem;color:var(--fd-text-tertiary)"></i><div class="fd-empty-title">No Files Yet</div><div class="fd-empty-desc">Upload files using the dropzone above.</div></div></td></tr>';
    return;
  }

  tbody.innerHTML = files
    .map((file) => {
      const iconInfo = fileTypeIcon(file.name);
      const proj = FDState.getProject(file.projectId);
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              <div style="width:32px;height:32px;border-radius:8px;background:${iconInfo.bg};display:flex;align-items:center;justify-content:center;flex-shrink:0">
                <i class="bi ${iconInfo.icon}" style="color:${iconInfo.color};font-size:0.9rem"></i>
              </div>
              <div style="min-width:0">
                <div class="text-truncate" style="font-weight:600;font-size:0.85rem;color:var(--fd-text-primary);max-width:clamp(130px,20vw,220px)" title="${file.name}">${file.name}</div>
                <div style="font-size:0.72rem;color:var(--fd-text-tertiary)">${file.size || ""}</div>
              </div>
            </div>
          </td>
          <td>
            <span class="fd-badge fd-badge-info" style="max-width:clamp(120px,16vw,180px);white-space:nowrap;overflow:hidden" title="${proj?.title || "N/A"}">
              <span class="text-truncate" style="min-width:0">${proj?.title || "N/A"}</span>
            </span>
          </td>
          <td><span class="fd-badge fd-badge-muted no-dot">${file.folder || "General"}</span></td>
          <td class="d-none d-xl-table-cell" style="font-size:0.85rem;white-space:nowrap">${file.size || "—"}</td>
          <td>
            <div class="d-flex align-items-center gap-2 text-nowrap">
              ${avatarHtml(file.uploadedBy, "xs")}
              <span class="text-truncate" style="font-size:0.8rem;max-width:110px">${FDState.userName(file.uploadedBy)}</span>
            </div>
          </td>
          <td style="font-size:0.8rem;white-space:nowrap">${formatDate(file.uploadedAt)}</td>
          <td class="text-end" style="white-space:nowrap">
            <div class="d-flex align-items-center justify-content-end gap-1">
              <button class="btn-fd-icon" style="width:28px;height:28px" title="Download" onclick="downloadFile('${file.id}', '${(file.name || "file").replace(/'/g, "\\'")}')">
                <i class="bi bi-download"></i>
              </button>
              <button class="btn-fd-icon" style="width:28px;height:28px" title="Delete" onclick="deleteFile('${file.id}')">
                <i class="bi bi-trash" style="color:var(--fd-error)"></i>
              </button>
            </div>
          </td>
        </tr>`;
    })
    .join("");
}

async function downloadFile(id, name) {
  if (typeof FDApi === "undefined" || !FDApi.isAuthenticated()) {
    FDToast.error("Not Authenticated", "Please sign in to download files.");
    return;
  }
  try {
    const res = await fetch(`${FDApi.config.baseUrl}/files/${id}/download`, {
      headers: { Authorization: `Bearer ${FDApi.getToken()}` },
    });
    if (!res.ok) throw new Error(`Download failed (${res.status})`);
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name || "download";
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    FDToast.error("Download Failed", err.message || "Could not download file.");
  }
}

async function handleFileUpload(files) {
  const user = FDState.getCurrentUser();
  const projectId = user.projectId || FDState.getProjects()[0]?.id || "";
  try {
    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);
      if (projectId) formData.append("project_id", projectId);
      formData.append("folder", "General");
      await FDState.addFile(formData);
    }
    await FDState.syncFromBackend();
    FDToast.success("Files Uploaded", `${files.length} file(s) added to the project.`);
    renderFilesTable();
  } catch (err) {
    FDToast.error("Upload Failed", err.message || "Could not upload files.");
  }
}

function deleteFile(id) {
  FDConfirm.show(
    "Delete File",
    "Are you sure you want to remove this file?",
    async () => {
      try {
        await FDState.deleteFile(id);
        await FDState.syncFromBackend();
        FDToast.warning("File Removed", "The file has been deleted.");
        renderFilesTable();
      } catch (err) {
        FDToast.error("Delete Failed", err.message || "Could not delete file.");
      }
    },
    "danger",
  );
}

function exportFilesCSV() {
  const rows = FDState.getFiles().map((f) => [
    f.name,
    f.type,
    f.size,
    FDState.getProject(f.projectId)?.title || "N/A",
    f.folder || "General",
    FDState.userName(f.uploadedBy),
    formatDate(f.uploadedAt),
  ]);
  exportToCSV(
    ["File Name", "Type", "Size", "Project", "Folder", "Uploaded By", "Upload Date"],
    rows,
    "flowdesk-files.csv",
  );
}

document.addEventListener("DOMContentLoaded", () => {
  renderFilesTable();
  initDropzone("file-dropzone", handleFileUpload);
  document.getElementById("btn-upload")?.addEventListener("click", () => {
    document.getElementById("file-dropzone")?.click();
  });
});

document.addEventListener("fd:synced", renderFilesTable);
