const FDToast = (() => {
    let e;
    function show(t, o, n, a = 4e3) {
      const s = {
          success: "bi-check-circle-fill",
          error: "bi-x-circle-fill",
          warning: "bi-exclamation-triangle-fill",
          info: "bi-info-circle-fill",
        },
        i = document.createElement("div");
      ((i.className = `fd-toast ${t}`),
        (i.innerHTML = `\n      <i class="bi ${s[t] || s.info} fd-toast-icon"></i>\n      <div class="fd-toast-body">\n        <div class="fd-toast-title">${o}</div>\n        ${n ? `<div class="fd-toast-msg">${n}</div>` : ""}\n      </div>\n      <button class="fd-toast-close" onclick="FDToast.dismiss(this.closest('.fd-toast'))">\n        <i class="bi bi-x"></i>\n      </button>\n    `),
        (function getContainer() {
          return (
            e ||
              ((e = document.getElementById("fd-toast-container")),
              e ||
                ((e = document.createElement("div")),
                (e.id = "fd-toast-container"),
                document.body.appendChild(e))),
            e
          );
        })().appendChild(i));
      const c = setTimeout(() => FDToast.dismiss(i), a);
      return ((i._timer = c), i);
    }
    return {
      success: (e, t, o) => show("success", e, t, o),
      error: (e, t, o) => show("error", e, t, o),
      warning: (e, t, o) => show("warning", e, t, o),
      info: (e, t, o) => show("info", e, t, o),
      dismiss: function dismiss(e) {
        e &&
          !e._removing &&
          ((e._removing = !0),
          clearTimeout(e._timer),
          e.classList.add("removing"),
          setTimeout(() => e.remove(), 400));
      },
    };
  })(),
  FDSearch = (() => {
    let e,
      t,
      o,
      n = !1;
    function buildResult(e, t, o, n, a) {
      return `\n      <div class="fd-search-result-item" onclick="location.href='${a}'">\n        <div class="fd-search-result-icon" style="background:${t}">\n          <i class="bi ${e}" style="color:#fff;font-size:0.85rem"></i>\n        </div>\n        <div>\n          <div class="fd-search-result-title">${o}</div>\n          <div class="fd-search-result-sub">${n}</div>\n        </div>\n      </div>`;
    }
    function openSearch() {
      e &&
        (e.classList.add("open"), (n = !0), setTimeout(() => t?.focus(), 100));
    }
    function closeSearch() {
      e &&
        (e.classList.remove("open"),
        (n = !1),
        t && (t.value = ""),
        o && (o.innerHTML = ""));
    }
    return {
      init() {
        ((e = document.getElementById("fd-search-overlay")),
          (t = document.getElementById("fd-search-input")),
          (o = document.getElementById("fd-search-results")),
          e &&
            (e.addEventListener("click", (t) => {
              t.target === e && closeSearch();
            }),
            t?.addEventListener("input", (e) =>
              (function performSearch(e) {
                if (!o) return;
                if (!e || e.length < 2) return void (o.innerHTML = "");
                e = e.toLowerCase();
                const t = FDState.getProjects()
                    .filter(
                      (t) =>
                        t.title.toLowerCase().includes(e) ||
                        t.category.toLowerCase().includes(e) ||
                        t.description.toLowerCase().includes(e),
                    )
                    .slice(0, 4),
                  n = FDState.getTasks()
                    .filter((t) => t.title.toLowerCase().includes(e))
                    .slice(0, 3),
                  a = FDState.getUsers()
                    .filter(
                      (t) =>
                        t.name.toLowerCase().includes(e) ||
                        t.email.toLowerCase().includes(e),
                    )
                    .slice(0, 3),
                  s =
                    window.location.pathname.includes("/admin/") ||
                    window.location.pathname.includes("/leader/") ||
                    window.location.pathname.includes("/member/") ||
                    window.location.pathname.includes("/shared/")
                      ? "../shared/"
                      : "shared/";
                let i = "";
                (t.length &&
                  ((i += '<div class="fd-search-section-label">Projects</div>'),
                  t.forEach((e) => {
                    i += buildResult(
                      "bi-folder2",
                      {
                        approved: "#10b981",
                        pending: "#f59e0b",
                        rejected: "#ef4444",
                        revision: "#8b5cf6",
                        completed: "#06b6d4",
                      }[e.status] || "#6366f1",
                      e.title,
                      e.category + " · " + e.status,
                      `${s}project-details.html?id=` + e.id,
                    );
                  })),
                  n.length &&
                    ((i += '<div class="fd-search-section-label">Tasks</div>'),
                    n.forEach((e) => {
                      i += buildResult(
                        "bi-check2-square",
                        "#3b82f6",
                        e.title,
                        "Assigned to " + FDState.userName(e.assigneeId),
                        `${s}my-tasks.html`,
                      );
                    })),
                  a.length &&
                    ((i += '<div class="fd-search-section-label">People</div>'),
                    a.forEach((e) => {
                      i += buildResult(
                        "bi-person",
                        "#8b5cf6",
                        e.name,
                        e.role + " · " + e.email,
                        "#",
                      );
                    })),
                  i ||
                    (i = `<div class="fd-empty" style="padding:2rem">\n        <div class="fd-empty-icon"><i class="bi bi-search"></i></div>\n        <div class="fd-empty-title">No results for "${e}"</div>\n      </div>`),
                  (o.innerHTML = i));
              })(e.target.value),
            ),
            document.addEventListener("keydown", (e) => {
              ((e.ctrlKey || e.metaKey) &&
                "k" === e.key &&
                (e.preventDefault(), n ? closeSearch() : openSearch()),
                "Escape" === e.key && n && closeSearch());
            }),
            document.querySelectorAll("[data-fd-search-open]").forEach((e) => {
              e.addEventListener("click", openSearch);
            })));
      },
      open: openSearch,
      close: closeSearch,
    };
  })();
function initTheme() {
  const e = FDState.getTheme();
  (document.documentElement.setAttribute("data-theme", e),
    document
      .querySelectorAll(".fd-theme-toggle, [data-fd-theme-toggle]")
      .forEach((t) => {
        (updateThemeIcon(t, e),
          t.addEventListener("click", () => {
            const e = FDState.toggleTheme();
            document
              .querySelectorAll(".fd-theme-toggle, [data-fd-theme-toggle]")
              .forEach((t) => updateThemeIcon(t, e));
          }));
      }));
}
function updateThemeIcon(e, t) {
  const o = e.querySelector("i");
  o && (o.className = "dark" === t ? "bi bi-sun-fill" : "bi bi-moon-fill");
}
function initSidebar() {
  const e = document.getElementById("fd-sidebar"),
    t = document.getElementById("fd-sidebar-overlay");
  if (!e) return;
  function toggleSidebar() {
    if (window.innerWidth < 992) {
      const o = e.classList.toggle("mobile-open");
      t?.classList.toggle("visible", o);
    } else {
      const t = e.classList.toggle("collapsed");
      FDState.setSidebarCollapsed(t);
    }
  }
  (FDState.isSidebarCollapsed() &&
    window.innerWidth >= 992 &&
    e.classList.add("collapsed"),
    document
      .querySelectorAll(".fd-topbar-toggle, [data-fd-sidebar-toggle]")
      .forEach((e) => {
        e.addEventListener("click", toggleSidebar);
      }),
    t?.addEventListener("click", () => {
      (e.classList.remove("mobile-open"), t.classList.remove("visible"));
    }));
  const o = window.location.pathname.split("/").pop() || "index.html";
  e.querySelectorAll(".fd-sidebar-item[href]").forEach((e) => {
    e.getAttribute("href").split("/").pop() === o && e.classList.add("active");
  });
}
function initNotifBadge() {
  const e = FDState.getUnreadCount();
  document.querySelectorAll(".fd-notif-count").forEach((t) => {
    ((t.textContent = e > 9 ? "9+" : String(e)),
      (t.style.display = e > 0 ? "" : "none"));
  });
}
function initProfileDropdown() {
  const e = FDState.getCurrentUser();
  (document
    .querySelectorAll("[data-fd-user-name]")
    .forEach((t) => (t.textContent = e.name)),
    document
      .querySelectorAll("[data-fd-user-role]")
      .forEach(
        (t) =>
          (t.textContent = e.role.charAt(0).toUpperCase() + e.role.slice(1)),
      ),
    document.querySelectorAll("[data-fd-user-avatar]").forEach((t) => {
      ((t.textContent = e.avatar), (t.style.background = e.avatarColor));
    }),
    document
      .querySelectorAll("[data-fd-user-email]")
      .forEach((t) => (t.textContent = e.email)));
  const t = document.querySelector(".fd-sidebar-user .fd-avatar");
  (t && ((t.textContent = e.avatar), (t.style.background = e.avatarColor)),
    document.querySelectorAll("[data-fd-dropdown-toggle]").forEach((e) => {
      const t = e.dataset.fdDropdownToggle;
      e.addEventListener("click", (e) => {
        e.stopPropagation();
        const o = document.getElementById(t);
        o &&
          o.classList.toggle("open") &&
          document.querySelectorAll(".fd-dropdown-menu.open").forEach((e) => {
            e !== o && e.classList.remove("open");
          });
      });
    }),
    document.addEventListener("click", () => {
      document
        .querySelectorAll(".fd-dropdown-menu.open")
        .forEach((e) => e.classList.remove("open"));
    }));
}
function initTabs() {
  document.querySelectorAll(".fd-tabs").forEach((e) => {
    e.querySelectorAll(".fd-tab").forEach((t) => {
      t.addEventListener("click", () => {
        (e
          .querySelectorAll(".fd-tab")
          .forEach((e) => e.classList.remove("active")),
          t.classList.add("active"));
        const o = t.dataset.fdTab;
        if (!o) return;
        const n = e.closest("[data-fd-tab-group]") || document;
        n.querySelectorAll(".fd-tab-content").forEach((e) =>
          e.classList.remove("active"),
        );
        const a = n.querySelector("#" + o) || document.getElementById(o);
        a && a.classList.add("active");
      });
    });
  });
}
function initRoleSwitcher() {
  document.querySelectorAll(".fd-role-btn").forEach((e) => {
    const t = e.dataset.userId;
    t &&
      (t === FDState.getCurrentUser().id && e.classList.add("active"),
      e.addEventListener("click", () => {
        FDState.switchUser(t);
        const e = FDState.getUser(t),
          o = window.location.pathname,
          n =
            o.includes("/admin/") ||
            o.includes("/leader/") ||
            o.includes("/member/") ||
            o.includes("/shared/")
              ? "../"
              : "",
          a = {
            teacher: n + "admin/dashboard.html",
            leader: n + "leader/dashboard.html",
            member: n + "member/dashboard.html",
          };
        (FDToast.success(
          "Switched to " + e.name,
          "Redirecting to your dashboard…",
        ),
          setTimeout(() => {
            window.location.href = a[e.role] || a.member;
          }, 1200));
      }));
  });
}
function initResetDemo() {
  document.querySelectorAll("[data-fd-reset-demo]").forEach((e) => {
    e.addEventListener("click", () => {
      confirm("Reset all demo data to defaults? This will reload the page.") &&
        FDState.reset();
    });
  });
}
function animateCounters() {
  document.querySelectorAll("[data-count-to]").forEach((e) => {
    const t = parseInt(e.dataset.countTo, 10),
      o = Date.now();
    requestAnimationFrame(function update() {
      const n = Date.now() - o,
        a = Math.min(n / 800, 1),
        s = 1 - Math.pow(1 - a, 3);
      ((e.textContent = Math.round(0 + (t - 0) * s)),
        a < 1 && requestAnimationFrame(update));
    });
  });
}
((window.FDModal = {
  open(e) {
    const t = document.getElementById(e);
    t && t.classList.add("open");
  },
  close(e) {
    const t = document.getElementById(e);
    t && t.classList.remove("open");
  },
  closeAll() {
    document
      .querySelectorAll(".fd-modal-overlay.open, .fd-drawer-overlay.open")
      .forEach((e) => e.classList.remove("open"));
  },
}),
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-fd-close-modal]");
    if (t) {
      const e =
        t.dataset.fdCloseModal ||
        t.closest(".fd-modal-overlay, .fd-drawer-overlay")?.id;
      e && FDModal.close(e);
    }
    const o = e.target.closest("[data-fd-open-modal]");
    o && FDModal.open(o.dataset.fdOpenModal);
    const n = e.target.closest("[data-fd-open-drawer]");
    n && FDModal.open(n.dataset.fdOpenDrawer);
  }),
  document
    .querySelectorAll(".fd-modal-overlay, .fd-drawer-overlay")
    .forEach((e) => {
      e.addEventListener("click", (t) => {
        t.target === e && e.classList.remove("open");
      });
    }),
  (window.FDConfirm = {
    _callback: null,
    show(e, t, o, n = "danger") {
      const a = document.getElementById("fd-confirm-overlay");
      a
        ? ((a.innerHTML = `\n      <div class="fd-confirm-box">\n        <div style="font-size:2.5rem;margin-bottom:1rem">${{ danger: "⚠️", warning: "⚠️", info: "ℹ️" }[n] || "❓"}</div>\n        <h5 style="font-weight:700;margin-bottom:0.5rem;color:var(--fd-text-primary)">${e}</h5>\n        <p style="font-size:0.875rem;color:var(--fd-text-secondary);margin-bottom:1.5rem">${t}</p>\n        <div style="display:flex;gap:0.75rem;justify-content:center">\n          <button class="btn-fd-secondary" onclick="FDConfirm.cancel()">Cancel</button>\n          <button class="btn-fd-${n}" onclick="FDConfirm.confirm()">Confirm</button>\n        </div>\n      </div>`),
          a.classList.add("open"),
          (this._callback = o))
        : confirm(e + "\n\n" + t) && o();
    },
    confirm() {
      (document.getElementById("fd-confirm-overlay")?.classList.remove("open"),
        this._callback && this._callback(),
        (this._callback = null));
    },
    cancel() {
      (document.getElementById("fd-confirm-overlay")?.classList.remove("open"),
        (this._callback = null));
    },
  }),
  document.addEventListener("DOMContentLoaded", async () => {
    // Route guard: check authentication on internal pages
    const path = window.location.pathname;
    const isPublicPage = path.endsWith('login.html') || path.endsWith('register.html') || path.endsWith('index.html') || path.endsWith('about.html') || path.endsWith('features.html') || path.endsWith('how-it-works.html');
    if (!isPublicPage && typeof FDApi !== "undefined" && !FDApi.isAuthenticated()) {
      const isSub = path.includes('/admin/') || path.includes('/leader/') || path.includes('/member/') || path.includes('/shared/');
      window.location.href = (isSub ? '../' : '') + 'login.html';
      return;
    }

    if (typeof FDState !== "undefined" && FDState.syncFromBackend) {
      await FDState.syncFromBackend();
    }

    (initTheme(),
      initSidebar(),
      initProfileDropdown(),
      initNotifBadge(),
      FDSearch.init(),
      initTabs(),
      initRoleSwitcher(),
      initResetDemo(),
      animateCounters(),
      setTimeout(() => {
        document
          .querySelectorAll(".fd-modal-overlay, .fd-drawer-overlay")
          .forEach((e) => {
            e._wired ||
              ((e._wired = !0),
              e.addEventListener("click", (t) => {
                t.target === e && e.classList.remove("open");
              }));
          });
      }, 200));
  }),
  (window.FDToast = FDToast),
  (window.FDSearch = FDSearch));
