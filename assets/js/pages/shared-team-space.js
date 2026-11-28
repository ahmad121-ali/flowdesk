let activeConvId = null;
const currentUser = FDState.getCurrentUser();
function renderConversations() {
  const e = document.getElementById("conversations-list"),
    t = FDState.getConversations();
  e.innerHTML = t
    .map((e) => {
      const t = e.participants.find((e) => e !== currentUser.id),
        n = FDState.getUser(t) || {
          name: "Team Chat",
          avatar: "TC",
          avatarColor: "var(--fd-grad-primary)",
        };
      return `\n          <div class="d-flex align-items-center gap-3 p-3 border-bottom" \n               style="cursor:pointer;background:${e.id === activeConvId ? "var(--fd-accent-light)" : "transparent"};transition:background 0.15s"\n               onclick="openConversation('${e.id}')">\n            <div class="fd-avatar fd-avatar-sm" style="background:${n.avatarColor}">${n.avatar}</div>\n            <div style="flex:1;min-width:0">\n              <div style="font-weight:600;font-size:0.875rem;color:var(--fd-text-primary)">${n.name}</div>\n              <div style="font-size:0.75rem;color:var(--fd-text-tertiary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${truncate(e.lastMessage || "", 35)}</div>\n            </div>\n            ${e.unread > 0 ? `<span class="fd-badge fd-badge-danger no-dot">${e.unread}</span>` : ""}\n          </div>`;
    })
    .join("");
}
function openConversation(e) {
  activeConvId = e;
  const t = FDState.getConversation(e);
  if (!t) return;
  const n = t.participants.find((e) => e !== currentUser.id),
    a = FDState.getUser(n);
  document.getElementById("chat-header").innerHTML =
    `\n        <div class="d-flex align-items-center gap-2">\n          ${avatarHtml(n, "sm")}\n          <div class="fd-section-title m-0">${a?.name || "Conversation"}</div>\n        </div>`;
  const r = document.getElementById("chat-messages");
  ((r.innerHTML = t.messages
    .map((e) => {
      const t = e.from === currentUser.id;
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
function sendChatMessage() {
  const e = document.getElementById("chat-input"),
    t = e.value.trim();
  t &&
    activeConvId &&
    (FDState.sendMessage(activeConvId, t),
    (e.value = ""),
    openConversation(activeConvId),
    FDToast.success("Message Sent", "Your message was delivered."));
}
document.addEventListener("DOMContentLoaded", () => {
  renderConversations();
});
