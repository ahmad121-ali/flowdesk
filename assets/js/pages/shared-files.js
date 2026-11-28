function renderFilesTable() {
  const e = document.getElementById("files-table-body"),
    t = FDState.getFiles();
  ((document.getElementById("files-count-badge").textContent =
    t.length + " files"),
    t.length
      ? (e.innerHTML = t
          .map((e) => {
            const t = fileTypeIcon(e.name),
              n = FDState.getProject(e.projectId);
            return `\n          <tr>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                <div style="width:32px;height:32px;border-radius:8px;background:${t.bg};display:flex;align-items:center;justify-content:center;flex-shrink:0">\n                  <i class="bi ${t.icon}" style="color:${t.color};font-size:0.9rem"></i>\n                </div>\n                <div>\n                  <div style="font-weight:600;font-size:0.875rem;color:var(--fd-text-primary)">${e.name}</div>\n                  <div style="font-size:0.72rem;color:var(--fd-text-tertiary)">${e.size}</div>\n                </div>\n              </div>\n            </td>\n            <td><span class="fd-badge fd-badge-info">${n?.title || "N/A"}</span></td>\n            <td><span class="fd-badge fd-badge-muted no-dot">${e.folder || "General"}</span></td>\n            <td style="font-size:0.85rem">${e.size}</td>\n            <td>\n              <div class="d-flex align-items-center gap-2">\n                ${avatarHtml(e.uploadedBy, "xs")}\n                <span style="font-size:0.8rem">${FDState.userName(e.uploadedBy)}</span>\n              </div>\n            </td>\n            <td style="font-size:0.8rem">${formatDate(e.uploadedAt)}</td>\n            <td class="text-end">\n              <div class="d-flex align-items-center justify-content-end gap-1">\n                <button class="btn-fd-icon" title="Download" onclick="FDToast.info('Demo Mode', 'File download is simulated in demo.')">\n                  <i class="bi bi-download"></i>\n                </button>\n                <button class="btn-fd-icon" title="Delete" onclick="deleteFile('${e.id}')">\n                  <i class="bi bi-trash" style="color:var(--fd-error)"></i>\n                </button>\n              </div>\n            </td>\n          </tr>`;
          })
          .join(""))
      : (e.innerHTML =
          '<tr><td colspan="7"><div class="fd-empty py-4"><i class="bi bi-folder-x" style="font-size:2rem;color:var(--fd-text-tertiary)"></i><div class="fd-empty-title">No Files Yet</div><div class="fd-empty-desc">Upload files using the dropzone above.</div></div></td></tr>'));
}
function handleFileUpload(e) {
  (e.forEach((e) => {
    const t = FDState.getCurrentUser(),
      n = t.projectId || "p1";
    FDState.addFile({
      name: e.name,
      type: e.name.split(".").pop().toLowerCase(),
      size: formatFileSize(e.size),
      uploadedBy: t.id,
      projectId: n,
      folder: "General",
    });
  }),
    FDToast.success(
      "Files Uploaded",
      `${e.length} file(s) added to the project.`,
    ),
    renderFilesTable());
}
function deleteFile(e) {
  FDConfirm.show(
    "Delete File",
    "Are you sure you want to remove this file?",
    () => {
      (FDState.deleteFile(e),
        FDToast.warning("File Removed", "The file has been deleted."),
        renderFilesTable());
    },
    "danger",
  );
}
function exportFilesCSV() {
  const e = FDState.getFiles().map((e) => [
    e.name,
    e.type,
    e.size,
    FDState.getProject(e.projectId)?.title || "N/A",
    e.folder || "General",
    FDState.userName(e.uploadedBy),
    formatDate(e.uploadedAt),
  ]);
  exportToCSV(
    [
      "File Name",
      "Type",
      "Size",
      "Project",
      "Folder",
      "Uploaded By",
      "Upload Date",
    ],
    e,
    "flowdesk-files.csv",
  );
}
document.addEventListener("DOMContentLoaded", () => {
  (renderFilesTable(),
    initDropzone("file-dropzone", handleFileUpload),
    document.getElementById("btn-upload").addEventListener("click", () => {
      document.getElementById("file-dropzone").click();
    }));
});
