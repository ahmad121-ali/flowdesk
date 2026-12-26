let currentFilter = "all";
const typeIcons = {
  approval: { icon: "bi-check-circle-fill", color: "success" },
  rejection: { icon: "bi-x-circle-fill", color: "danger" },
  revision: { icon: "bi-arrow-counterclockwise", color: "warning" },
  task: { icon: "bi-check2-square", color: "primary" },
  message: { icon: "bi-chat-dots-fill", color: "violet" },
  system: { icon: "bi-info-circle-fill", color: "cyan" },
};
function setFilter(t) {
  ((currentFilter = t),
    document.querySelectorAll('[id^="tab-"]').forEach((e) => {
      e.className =
        e.id === `tab-${t}` ? "btn-fd-primary btn-sm" : "btn-fd-ghost btn-sm";
    }),
    renderNotifications());
}
function resolveNotifLink(t) {
  return t
    ? t.startsWith("http") || t.startsWith("../")
      ? t
      : t.startsWith("admin-")
        ? `../admin/${t.replace("admin-", "")}`
        : "approvals.html" === t || "audit-logs.html" === t
          ? `../admin/${t}`
          : "leader-reviews.html" === t
            ? "reviews.html"
            : "leader-contributions.html" === t
              ? "contributions.html"
              : "leader-calendar.html" === t
                ? "calendar.html"
                : t.startsWith("leader-")
                  ? `../leader/${t.replace("leader-", "")}`
                  : "project-proposals.html" === t || "team.html" === t
                    ? `../leader/${t}`
                    : t.startsWith("member-dashboard.html")
                      ? "../member/dashboard.html"
                      : t
    : "";
}
function renderNotifications() {
  const t = FDState.getCurrentUser();
  let e = FDState.getNotifications(t.id);
  "unread" === currentFilter
    ? (e = e.filter((t) => !t.read))
    : "all" !== currentFilter &&
      (e = e.filter(
        (t) => t.type === currentFilter || t.type?.startsWith(currentFilter),
      ));
  const i = document.getElementById("notifications-list");
  0 !== e.length
    ? (i.innerHTML = e
        .map((t) => {
          const e = typeIcons[t.type] || { icon: "bi-bell", color: "primary" };
          return `\n          <div class="d-flex align-items-start gap-3 p-3 mb-2 rounded ${t.read ? "" : "border border-accent"}" style="background:var(--fd-bg-primary);${t.read ? "" : "border-left:3px solid var(--fd-accent)!important"}">\n            <div class="fd-stat-icon ${e.color}" style="width:38px;height:38px;flex-shrink:0">\n              <i class="bi ${e.icon}"></i>\n            </div>\n            <div style="flex:1;min-width:0">\n              <div class="d-flex align-items-center justify-content-between gap-2 flex-wrap">\n                <div style="font-weight:700;color:var(--fd-text-primary);font-size:0.9rem">${t.title}</div>\n                <div class="d-flex align-items-center gap-2">\n                  ${t.read ? "" : '<span class="fd-badge fd-badge-primary" style="font-size:0.65rem">New</span>'}\n                  <span class="text-muted" style="font-size:0.75rem">${FDState.relativeTime(t.timestamp)}</span>\n                </div>\n              </div>\n              <div class="text-muted mt-1" style="font-size:0.85rem">${t.body || ""}</div>\n              <div class="d-flex gap-2 mt-2">\n                ${t.link ? `<a href="${resolveNotifLink(t.link)}" class="btn-fd-primary btn-sm py-1 px-2" style="font-size:0.75rem"><i class="bi bi-arrow-right"></i> View</a>` : ""}\n                ${t.read ? "" : `<button class="btn-fd-ghost btn-sm py-1 px-2" style="font-size:0.75rem" onclick="markRead('${t.id}')"><i class="bi bi-check2"></i> Mark Read</button>`}\n              </div>\n            </div>\n          </div>`;
        })
        .join(""))
    : (i.innerHTML =
        '\n          <div class="fd-empty py-5">\n            <i class="bi bi-bell-slash text-muted" style="font-size:2.5rem"></i>\n            <div class="fd-empty-title">No Notifications</div>\n            <div class="fd-empty-desc">You\'re all caught up! No notifications match this filter.</div>\n          </div>');
}
async function markRead(t) {
  await FDState.markNotificationRead(t);
  renderNotifications();
  if (typeof refreshNavigationChrome === "function") refreshNavigationChrome();
}
async function markAllRead() {
  const t = FDState.getCurrentUser();
  await FDState.markAllNotificationsRead(t.id);
  FDToast.success("Done", "All notifications marked as read.");
  renderNotifications();
  if (typeof refreshNavigationChrome === "function") refreshNavigationChrome();
}
document.addEventListener("DOMContentLoaded", renderNotifications);
document.addEventListener("fd:synced", renderNotifications);
