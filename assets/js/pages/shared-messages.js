let activeConvId = null;
const me = FDState.getCurrentUser();
function renderConversations() {
  const e = FDState.getConversations(),
    t = document.getElementById("conversations-list");
  e && 0 !== e.length
    ? (t.innerHTML = e
        .map((e) => {
          const t = e.participants.find((e) => e !== me.id),
            n = FDState.getUser(t);
          return `\n          <div class="d-flex align-items-center gap-2 p-2 rounded mb-1 ${e.id === activeConvId ? "fd-sidebar-item active" : "fd-sidebar-item"}" style="cursor:pointer" onclick="openConversation('${e.id}')">\n            <div class="fd-avatar fd-avatar-sm" style="background:${n?.avatarColor || "var(--fd-grad-primary)"}">\n              ${n?.avatar || "?"}\n            </div>\n            <div style="flex:1;min-width:0">\n              <div style="font-weight:600;font-size:0.85rem;color:var(--fd-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${n?.name || "Unknown"}</div>\n              <div style="font-size:0.75rem;color:var(--fd-text-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${e.lastMessage || "..."}</div>\n            </div>\n          </div>`;
        })
        .join(""))
    : (t.innerHTML =
        '<div class="text-muted p-3 text-center" style="font-size:0.85rem">No conversations yet.</div>');
}
function openConversation(e) {
  activeConvId = e;
  const t = FDState.getConversation(e);
  if (!t) return;
  const n = t.participants.find((e) => e !== me.id),
    r = FDState.getUser(n);
  document.getElementById("thread-header").innerHTML =
    `\n        <div class="d-flex align-items-center gap-2">\n          <div class="fd-avatar fd-avatar-sm" style="background:${r?.avatarColor || "var(--fd-grad-primary)"}">${r?.avatar || "?"}</div>\n          <div>\n            <div style="font-weight:700;color:var(--fd-text-primary)">${r?.name || "Unknown"}</div>\n            <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">${r?.email || ""}</div>\n          </div>\n        </div>`;
  const i = t.messages || [],
    a = document.getElementById("thread-messages");
  ((a.innerHTML =
    0 === i.length
      ? '<div class="text-muted text-center" style="font-size:0.85rem">No messages yet. Say hello!</div>'
      : i
          .map((e) => {
            const t = e.from === me.id,
              n = FDState.getUser(e.from);
            return `\n            <div class="d-flex ${t ? "justify-content-end" : "justify-content-start"} mb-2">\n              <div style="max-width:70%">\n                <div style="font-size:0.65rem;color:var(--fd-text-tertiary);margin-bottom:2px;text-align:${t ? "right" : "left"}">${n?.name || "You"}</div>\n                <div class="px-3 py-2 rounded" style="background:${t ? "var(--fd-accent)" : "var(--fd-bg-primary)"};color:${t ? "#fff" : "var(--fd-text-primary)"};font-size:0.875rem;border:1px solid var(--fd-border)">\n                  ${e.text}\n                </div>\n                <div style="font-size:0.65rem;color:var(--fd-text-tertiary);margin-top:2px;text-align:${t ? "right" : "left"}">${FDState.relativeTime(e.time)}</div>\n              </div>\n            </div>`;
          })
          .join("")),
    (a.scrollTop = a.scrollHeight),
    (document.getElementById("reply-area").style.display = ""),
    renderConversations());
}
function sendMsg() {
  const e = document.getElementById("msg-input"),
    t = e.value.trim();
  t &&
    activeConvId &&
    (FDState.sendMessage(activeConvId, t),
    (e.value = ""),
    openConversation(activeConvId));
}
document.addEventListener("DOMContentLoaded", () => {
  renderConversations();
});
