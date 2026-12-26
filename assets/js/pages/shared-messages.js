let activeConvId = null;

function resolveMsgConvMeta(conv, me) {
  const participants = conv.participants || [];
  let other = null;
  for (const p of participants) {
    if (typeof p === "object" && p !== null) {
      if (String(p.id) !== String(me.id)) {
        other = p;
        break;
      }
    } else if (String(p) !== String(me.id)) {
      other = FDState.getUser(p);
      if (other) break;
    }
  }
  const isGroup = conv.type === "group" || participants.length > 2;
  const title = isGroup
    ? conv.name || "Team Chat"
    : other?.name || conv.name || "Conversation";
  const subtitle = !isGroup
    ? other?.email || conv.name || ""
    : `${participants.length} participants`;
  const avatar =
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
  return { title, subtitle, avatar, avatarColor, other, isGroup };
}

function renderConversations() {
  const me = FDState.getCurrentUser(),
    convs = FDState.getConversations(),
    listEl = document.getElementById("conversations-list");
  if (!listEl) return;
  convs && 0 !== convs.length
    ? (listEl.innerHTML = convs
        .map((c) => {
          const meta = resolveMsgConvMeta(c, me);
          const isActive = activeConvId !== null && String(c.id) === String(activeConvId);
          return `
          <div class="d-flex align-items-center gap-2 p-2 rounded mb-1 ${isActive ? "fd-sidebar-item active" : "fd-sidebar-item"}" style="cursor:pointer" onclick="openConversation('${c.id}')">
            <div class="fd-avatar fd-avatar-sm" style="background:${meta.avatarColor}">
              ${meta.avatar}
            </div>
            <div style="flex:1;min-width:0">
              <div style="font-weight:600;font-size:0.85rem;color:var(--fd-text-primary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${meta.title}</div>
              <div style="font-size:0.75rem;color:var(--fd-text-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${c.lastMessage || "..."}</div>
            </div>
          </div>`;
        })
        .join(""))
    : (listEl.innerHTML =
        '<div class="text-muted p-3 text-center" style="font-size:0.85rem">No conversations yet.</div>');
}
function openConversation(id) {
  const me = FDState.getCurrentUser();
  activeConvId = id;
  const conv = FDState.getConversation(id);
  if (!conv) return;
  const meta = resolveMsgConvMeta(conv, me);
  document.getElementById("thread-header").innerHTML = `
        <div class="d-flex align-items-center gap-2">
          <div class="fd-avatar fd-avatar-sm" style="background:${meta.avatarColor}">${meta.avatar}</div>
          <div>
            <div style="font-weight:700;color:var(--fd-text-primary)">${meta.title}</div>
            <div style="font-size:0.75rem;color:var(--fd-text-tertiary)">${meta.subtitle}</div>
          </div>
        </div>`;
  const msgs = conv.messages || [],
    threadEl = document.getElementById("thread-messages");
  ((threadEl.innerHTML =
    0 === msgs.length
      ? '<div class="text-muted text-center" style="font-size:0.85rem">No messages yet. Say hello!</div>'
      : msgs
          .map((m) => {
            const isMine = String(m.from) === String(me.id),
              sender = FDState.getUser(m.from);
            return `
            <div class="d-flex ${isMine ? "justify-content-end" : "justify-content-start"} mb-2">
              <div style="max-width:70%">
                <div style="font-size:0.65rem;color:var(--fd-text-tertiary);margin-bottom:2px;text-align:${isMine ? "right" : "left"}">${isMine ? "You" : m.senderName || sender?.name || "User"}</div>
                <div class="px-3 py-2 rounded" style="background:${isMine ? "var(--fd-accent)" : "var(--fd-bg-primary)"};color:${isMine ? "#fff" : "var(--fd-text-primary)"};font-size:0.875rem;border:1px solid var(--fd-border)">
                  ${m.text}
                </div>
                <div style="font-size:0.65rem;color:var(--fd-text-tertiary);margin-top:2px;text-align:${isMine ? "right" : "left"}">${FDState.relativeTime(m.time)}</div>
              </div>
            </div>`;
          })
          .join("")),
    (threadEl.scrollTop = threadEl.scrollHeight),
    (document.getElementById("reply-area").style.display = ""),
    renderConversations());
}
async function sendMsg() {
  const input = document.getElementById("msg-input"),
    text = input.value.trim();
  if (text && activeConvId) {
    try {
      await FDState.sendMessage(activeConvId, text);
      input.value = "";
      openConversation(activeConvId);
    } catch (err) {
      FDToast.error("Send Failed", err.message || "Could not send message.");
    }
  }
}
document.addEventListener("DOMContentLoaded", renderConversations);
document.addEventListener("fd:synced", renderConversations);
