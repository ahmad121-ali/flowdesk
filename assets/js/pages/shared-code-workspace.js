const STORAGE_CODE_KEY = "flowdesk_workspace_code";
let codeFiles = {},
  activeFile = "index.html",
  monacoInstance = null,
  fallbackTextarea = null;
const defaultFiles = {
  "index.html": "<!DOCTYPE html>\n<html>\n<head>\n  <title>FlowDesk Project</title>\n  <link rel=\"stylesheet\" href=\"style.css\">\n</head>\n<body>\n  <h1>Welcome to your workspace</h1>\n  <p id=\"output\">Ready for code.</p>\n  <script src=\"script.js\"></script>\n</body>\n</html>",
  "style.css": "body {\n  font-family: sans-serif;\n  padding: 2rem;\n  background: #f8fafc;\n  color: #1e293b;\n}",
  "script.js": "// Write client scripts here\nconsole.log('FlowDesk Workspace initialized');"
};
function parseWorkspaceResponse(e) {
  if (!e || "object" != typeof e) return null;
  let t = e.files ?? e.data ?? e;
  t && "object" == typeof t && !Array.isArray(t) && t.files && (t = t.files);
  const a = {};
  if (Array.isArray(t))
    t.forEach((e) => {
      if (!e || "object" != typeof e) return;
      const t = e.filename || e.name || e.path;
      t && "string" == typeof e.content && (a[t] = e.content);
    });
  else if (t && "object" == typeof t)
    Object.keys(t).forEach((e) => {
      "string" == typeof t[e] &&
        (e in defaultFiles || e.includes(".")) &&
        (a[e] = t[e]);
    });
  return Object.keys(a).length ? a : null;
}
function getWorkspaceParams() {
  const e = new URLSearchParams(window.location.search),
    t = e.get("project_id") || e.get("projectId");
  if (t) return { project_id: Number(t) || t };
  if (typeof FDState !== "undefined") {
    const u = FDState.getCurrentUser();
    const pid = u?.projectId || FDState.getProjects()[0]?.id;
    if (pid) return { project_id: Number(pid) || pid };
  }
  return void 0;
}
async function loadSavedCode() {
  try {
    const e = localStorage.getItem(STORAGE_CODE_KEY);
    codeFiles = e ? { ...defaultFiles, ...JSON.parse(e) } : { ...defaultFiles };
  } catch (e) {
    codeFiles = { ...defaultFiles };
  }
  if ("undefined" != typeof FDApi && FDApi.isAuthenticated()) {
    try {
      const e = await FDApi.workspace.getFiles(getWorkspaceParams()),
        t = parseWorkspaceResponse(e);
      if (t) {
        codeFiles = { ...defaultFiles, ...t };
        try {
          localStorage.setItem(STORAGE_CODE_KEY, JSON.stringify(codeFiles));
        } catch (e) {}
        (monacoInstance || fallbackTextarea) &&
          (setEditorContent(codeFiles[activeFile]), updatePreview());
      }
    } catch (e) {
      console.warn("[FlowDesk] Workspace API load failed, using local cache:", e);
    }
  }
}
async function saveCode(e = !0) {
  const t = getCurrentEditorContent();
  codeFiles[activeFile] = t;
  try {
    localStorage.setItem(STORAGE_CODE_KEY, JSON.stringify(codeFiles));
  } catch (e) {}
  updatePreview();
  if ("undefined" != typeof FDApi && FDApi.isAuthenticated()) {
    try {
      const t = getWorkspaceParams(),
        a = t ? { ...t, files: codeFiles } : { files: codeFiles };
      await FDApi.workspace.save(a);
      if (e) FDToast.success("Saved Successfully", `Changes saved to ${activeFile}`);
    } catch (t) {
      console.warn("[FlowDesk] Workspace API save failed:", t);
      if (e)
        FDToast.warning(
          "Saved Locally",
          `Could not sync ${activeFile} to server; saved locally.`,
        );
    }
  } else if (e) {
    FDToast.success("Saved Successfully", `Changes saved to ${activeFile}`);
  }
}
function resetCode() {
  FDConfirm.show(
    "Reset Workspace Code?",
    "Are you sure you want to revert all workspace files to their original default state? Unsaved customizations will be lost.",
    async () => {
      codeFiles = { ...defaultFiles };
      localStorage.removeItem(STORAGE_CODE_KEY);
      if ("undefined" != typeof FDApi && FDApi.isAuthenticated()) {
        try {
          await FDApi.workspace.reset();
        } catch (e) {
          console.warn("[FlowDesk] Workspace API reset failed:", e);
        }
      }
      setEditorContent(codeFiles[activeFile]);
      updatePreview();
      FDToast.info("Workspace Reset", "Files restored to default templates.");
    },
    "warning",
  );
}
function getLanguage(e) {
  return e.endsWith(".html")
    ? "html"
    : e.endsWith(".css")
      ? "css"
      : e.endsWith(".js")
        ? "javascript"
        : "plaintext";
}
function getCurrentEditorContent() {
  return monacoInstance
    ? monacoInstance.getValue()
    : fallbackTextarea
      ? fallbackTextarea.value
      : codeFiles[activeFile] || "";
}
function setEditorContent(e) {
  const t = getLanguage(activeFile);
  if (monacoInstance) {
    monacoInstance.setValue(e);
    const a = monacoInstance.getModel();
    a && window.monaco && monaco.editor.setModelLanguage(a, t);
  }
  (fallbackTextarea && (fallbackTextarea.value = e), updateStatusBar());
}
function switchFile(e) {
  codeFiles[e] &&
    ((codeFiles[activeFile] = getCurrentEditorContent()),
    (activeFile = e),
    document.querySelectorAll(".fd-code-file-item").forEach((t) => {
      t.classList.toggle("active", t.dataset.file === e);
    }),
    document.querySelectorAll(".fd-code-tab").forEach((t) => {
      t.classList.toggle("active", t.dataset.tabFile === e);
    }),
    setEditorContent(codeFiles[e]));
}
function updatePreview() {
  const e = document.getElementById("preview-iframe");
  if (!e) return;
  codeFiles[activeFile] = getCurrentEditorContent();
  const t = codeFiles["index.html"] || "",
    a = codeFiles["style.css"] || "",
    n = codeFiles["script.js"] || "";
  let o = t;
  ((o = o.includes("</head>")
    ? o.replace("</head>", `<style>\n${a}\n</style>\n</head>`)
    : `<style>\n${a}\n</style>\n` + o),
    o.includes("</body>")
      ? (o = o.replace(
          "</body>",
          `<script>\ntry {\n${n}\n} catch(err) { console.error(err); }\n<\/script>\n</body>`,
        ))
      : (o += `<script>\ntry {\n${n}\n} catch(err) { console.error(err); }\n<\/script>`),
    (o = o.replace(/<link[^>]*href=["']style\.css["'][^>]*>/gi, "")),
    (o = o.replace(/<script[^>]*src=["']script\.js["'][^>]*><\/script>/gi, "")),
    (e.srcdoc = o));
}
function updateStatusBar() {
  const e = document.getElementById("sb-filename"),
    t = document.getElementById("sb-language"),
    a = document.getElementById("sb-cursor");
  if (
    (e && (e.querySelector("span").textContent = activeFile),
    t &&
      (t.querySelector("span").textContent =
        getLanguage(activeFile).toUpperCase()),
    monacoInstance)
  ) {
    const e = monacoInstance.getPosition();
    e &&
      a &&
      (a.querySelector("span").textContent =
        `Ln ${e.lineNumber}, Col ${e.column}`);
  }
}
function initMonaco() {
  ((fallbackTextarea = document.getElementById("fd-fallback-editor")),
    "undefined" != typeof require
      ? (require.config({
          paths: {
            vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.44.0/min/vs",
          },
        }),
        require(["vs/editor/editor.main"], function () {
          try {
            const e = document.getElementById("fd-monaco-editor");
            ((monacoInstance = monaco.editor.create(e, {
              value: codeFiles[activeFile],
              language: getLanguage(activeFile),
              theme: "vs-dark",
              fontSize: 14,
              minimap: { enabled: !1 },
              automaticLayout: !0,
              lineNumbers: "on",
              wordWrap: "on",
              scrollBeyondLastLine: !1,
              tabSize: 2,
            })),
              monacoInstance.onDidChangeCursorPosition(() => {
                updateStatusBar();
              }));
            let t = null;
            (monacoInstance.onDidChangeModelContent(() => {
              (clearTimeout(t),
                (t = setTimeout(() => {
                  updatePreview();
                }, 800)));
            }),
              updatePreview(),
              updateStatusBar());
          } catch (e) {
            (console.warn("[FlowDesk] Monaco init error, falling back:", e),
              showFallbackTextarea());
          }
        }, function (e) {
          (console.warn(
            "[FlowDesk] Monaco load failed, using fallback textarea:",
            e,
          ),
            showFallbackTextarea());
        }))
      : showFallbackTextarea());
}
function showFallbackTextarea() {
  const e = document.getElementById("fd-monaco-editor");
  (e && (e.style.display = "none"),
    fallbackTextarea &&
      ((fallbackTextarea.style.display = "block"),
      (fallbackTextarea.value = codeFiles[activeFile]),
      fallbackTextarea.addEventListener("input", () => {
        updatePreview();
      }),
      updatePreview(),
      updateStatusBar()));
}
document.addEventListener("fd:synced", loadSavedCode);
document.addEventListener("DOMContentLoaded", () => {
  (loadSavedCode(),
    initMonaco(),
    document.querySelectorAll(".fd-code-file-item").forEach((e) => {
      e.addEventListener("click", () => {
        switchFile(e.dataset.file);
      });
    }),
    document.querySelectorAll(".fd-code-tab").forEach((e) => {
      e.addEventListener("click", () => {
        switchFile(e.dataset.tabFile);
      });
    }),
    document
      .getElementById("btn-save-code")
      ?.addEventListener("click", () => saveCode(!0)),
    document
      .getElementById("btn-save-topbar")
      ?.addEventListener("click", () => saveCode(!0)),
    document
      .getElementById("btn-reset-code")
      ?.addEventListener("click", resetCode),
    document
      .getElementById("btn-refresh-preview")
      ?.addEventListener("click", () => {
        (updatePreview(),
          FDToast.info("Preview Refreshed", "Sandboxed frame reloaded."));
      }),
    document
      .getElementById("btn-popout-preview")
      ?.addEventListener("click", () => {
        const e = document.getElementById("preview-iframe");
        if (!e || !e.srcdoc) return;
        const t = new Blob([e.srcdoc], { type: "text/html" }),
          a = URL.createObjectURL(t);
        window.open(a, "_blank");
      }),
    document.addEventListener("keydown", (e) => {
      (e.ctrlKey || e.metaKey) &&
        "s" === e.key &&
        (e.preventDefault(), saveCode(!0));
    }));
});
