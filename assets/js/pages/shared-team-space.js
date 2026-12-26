let activeConvId = null;
let currentUser = FDState.getCurrentUser();
function resolveConvMeta(conv, currentUser) {
  const participants = conv.participants || [];
  let other = null;
  for (const p of participants) {
    if (typeof p === "object" && p !== null) {
      if (String(p.id) !== String(currentUser.id)) {
        other = p;
        break;
      }
    } else if (String(p) !== String(currentUser.id)) {
      other = FDState.getUser(p);
      if (other) break;
    }
  }
  const isGroup = conv.type === "group" || participants.length > 2;
  const title = isGroup
    ? conv.name || "Team Chat"
    : other?.name || conv.name || "Conversation";
  const subtitle = !isGroup && conv.name && other?.name ? conv.name : "";
  const initials =
    !isGroup && other?.avatar
      ? other.avatar
      : title
          .split(/\s+/)
          .filter((w) => /^[A-Za-z0-9]/.test(w))
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join("") || "TC";
  const avatarColor =
    !isGroup && other?.avatarColor ? other.avatarColor : "var(--fd-grad-primary)";
  return { title, subtitle, initials, avatarColor, other, isGroup };
}

function renderConversations() {
  currentUser = FDState.getCurrentUser();
  const listEl = document.getElementById("conversations-list"),
    convs = FDState.getConversations();
  listEl.innerHTML =
    convs
      .map((conv) => {
        const meta = resolveConvMeta(conv, currentUser);
        return `
          <div class="d-flex align-items-center gap-3 p-3 border-bottom"
               style="cursor:pointer;background:${activeConvId !== null && String(conv.id) === String(activeConvId) ? "var(--fd-accent-light)" : "transparent"};transition:background 0.15s"
               onclick="openConversation('${conv.id}')">
            <div class="fd-avatar fd-avatar-sm" style="background:${meta.avatarColor}">${meta.initials}</div>
            <div style="flex:1;min-width:0">
              <div class="text-truncate" style="font-weight:600;font-size:0.875rem;color:var(--fd-text-primary)">${meta.title}</div>
              <div style="font-size:0.75rem;color:var(--fd-text-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${truncate(conv.lastMessage || "", 35)}</div>
            </div>
            ${conv.unread > 0 ? `<span class="fd-badge fd-badge-danger no-dot">${conv.unread}</span>` : ""}
          </div>`;
      })
      .join("") ||
    '<div class="p-4 text-center text-muted" style="font-size:0.85rem">No conversations found.</div>';
}
function openConversation(id) {
  currentUser = FDState.getCurrentUser();
  activeConvId = id;
  const conv = FDState.getConversation(id);
  if (!conv) return;
  const meta = resolveConvMeta(conv, currentUser);
  document.getElementById("chat-header").innerHTML = `
        <div class="d-flex align-items-center gap-2">
          <div class="fd-avatar fd-avatar-sm" style="background:${meta.avatarColor}">${meta.initials}</div>
          <div>
            <div class="fd-section-title m-0">${meta.title}</div>
            ${meta.subtitle ? `<div style="font-size:0.72rem;color:var(--fd-text-tertiary)">${meta.subtitle}</div>` : ""}
          </div>
        </div>`;
  const r = document.getElementById("chat-messages");
  ((r.innerHTML = (conv.messages || [])
    .map((e) => {
      const t = String(e.from) === String(currentUser.id);
      return (
        FDState.getUser(e.from),
        `\n          <div class="d-flex align-items-start gap-2 ${t ? "flex-row-reverse" : ""}">\n            ${avatarHtml(e.from, "xs")}\n            <div style="max-width:70%">\n              <div style="background:${t ? "var(--fd-accent)" : "var(--fd-bg-primary)"};color:${t ? "#fff" : "var(--fd-text-primary)"};\n                           padding:0.6rem 0.875rem;border-radius:${t ? "12px 12px 4px 12px" : "12px 12px 12px 4px"};\n                           font-size:0.875rem;line-height:1.5">${e.text}</div>\n              <div style="font-size:0.7rem;color:var(--fd-text-tertiary);margin-top:2px;text-align:${t ? "right" : "left"}">${FDState.relativeTime(e.time)}</div>\n            </div>\n          </div>`
      );
    })
    .join("")),
    (r.scrollTop = r.scrollHeight),
    (document.getElementById("chat-input-area").style.display = "block"),
    (document.getElementById("chat-input").onkeydown = (e) => {
      "Enter" === e.key && sendChatMessage();
    }),
    renderConversations());
}
async function sendChatMessage() {
  const e = document.getElementById("chat-input"),
    t = e.value.trim();
  if (t && activeConvId) {
    await FDState.sendMessage(activeConvId, t);
    e.value = "";
    openConversation(activeConvId);
    FDToast.success("Message Sent", "Your message was delivered.");
  }
}
document.addEventListener("DOMContentLoaded", renderConversations);
document.addEventListener("fd:synced", renderConversations);
