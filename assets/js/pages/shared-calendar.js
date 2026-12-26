let currentDate = new Date();
function changeMonth(e) {
  (currentDate.setMonth(currentDate.getMonth() + e), renderCalendar());
}
function renderCalendar() {
  const e = currentDate.getFullYear(),
    t = currentDate.getMonth();
  document.getElementById("calendar-month-title").textContent = new Date(
    e,
    t,
  ).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const n = FDState.getTasks(),
    r = {};
  n.forEach((e) => {
    if (e.dueDate) {
      const t = e.dueDate.substring(0, 10);
      (r[t] || (r[t] = []), r[t].push(e));
    }
  });
  const a = new Date(e, t, 1).getDay(),
    d = new Date(e, t + 1, 0).getDate(),
    i = new Date(),
    o = document.getElementById("calendar-grid");
  let s = "";
  for (let e = 0; e < a; e++)
    s += '<div style="padding:0.2rem"></div>';
  for (let n = 1; n <= d; n++) {
    const a = `${e}-${String(t + 1).padStart(2, "0")}-${String(n).padStart(2, "0")}`,
      d = n === i.getDate() && t === i.getMonth() && e === i.getFullYear(),
      o = r[a];
    s += `\n          <div style="padding:0.15rem">\n            <div style="text-align:center;border-radius:8px;padding:0.45rem 0.2rem;cursor:${o ? "pointer" : "default"};\n                        background:${d ? "var(--fd-accent)" : o ? "var(--fd-accent-light)" : "transparent"};\n                        color:${d ? "#fff" : "var(--fd-text-primary)"};font-size:0.8rem;font-weight:${d ? "700" : "400"}"\n                 title="${o ? o.map((e) => e.title).join(", ") : ""}">\n              ${n}\n              ${o ? `<div style="width:4px;height:4px;border-radius:50%;background:${d ? "#fff" : "var(--fd-accent)"};margin:2px auto 0"></div>` : ""}\n            </div>\n          </div>`;
  }
  o.innerHTML = s;
}
function renderUpcoming() {
  const e = document.getElementById("upcoming-list"),
    t = FDState.getTasks((e) => "done" !== e.status && e.dueDate)
      .sort((e, t) => new Date(e.dueDate) - new Date(t.dueDate))
      .slice(0, 8);
  e.innerHTML =
    t
      .map((e) => {
        const t = isOverdue(e.dueDate),
          n = daysUntil(e.dueDate);
        return `\n          <div class="d-flex align-items-start gap-3 mb-3 pb-3 border-bottom" style="border-color:var(--fd-border-light)!important">\n            <div style="width:8px;height:8px;border-radius:50%;margin-top:5px;flex-shrink:0;\n                        background:${t ? "var(--fd-error)" : n <= 3 ? "var(--fd-warning)" : "var(--fd-success)"}"></div>\n            <div style="flex:1;min-width:0">\n              <div style="font-weight:600;font-size:0.85rem;color:var(--fd-text-primary);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${e.title}</div>\n              <div style="font-size:0.75rem;color:${t ? "var(--fd-error)" : "var(--fd-text-tertiary)"}">\n                ${t ? "OVERDUE" : 0 === n ? "Due today" : `${n}d left`} · ${formatDate(e.dueDate)}\n              </div>\n            </div>\n            ${priorityBadge(e.priority)}\n          </div>`;
      })
      .join("") ||
    '<div class="text-muted text-center py-3" style="font-size:0.875rem">No upcoming deadlines 🎉</div>';
}
function renderAllCalendar() {
  renderCalendar();
  renderUpcoming();
}
document.addEventListener("DOMContentLoaded", renderAllCalendar);
document.addEventListener("fd:synced", renderAllCalendar);
