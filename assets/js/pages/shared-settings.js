function saveProfile() {
  const e = FDState.getCurrentUser();
  ((e.name = document.getElementById("setting-name").value.trim() || e.name),
    (e.bio = document.getElementById("setting-bio").value.trim()),
    (e.phone = document.getElementById("setting-phone").value.trim()),
    FDToast.success(
      "Profile Saved",
      "Your profile information has been updated.",
    ),
    (document.getElementById("profile-name").textContent = e.name));
}
function toggleDark(e) {
  (FDState.setTheme(e ? "dark" : "light"),
    FDToast.info("Theme Changed", `Switched to ${e ? "dark" : "light"} mode.`));
}
function savePref(e, t) {
  (FDState.setPref(e, t),
    FDToast.success("Preference Saved", `${e} has been updated.`));
}
function switchRole(e) {
  FDState.switchUser(e);
  const t = FDState.getCurrentUser(),
    n = {
      teacher: "../admin/dashboard.html",
      leader: "../leader/dashboard.html",
      member: "../member/dashboard.html",
    };
  (FDToast.info("Role Switched", `Now viewing as ${t.name} (${t.role}).`),
    setTimeout(() => {
      window.location.href = n[t.role] || "../admin/dashboard.html";
    }, 800));
}
document.addEventListener("DOMContentLoaded", () => {
  const e = FDState.getCurrentUser(),
    t = FDState.getPrefs();
  ((document.getElementById("profile-avatar").textContent = e.avatar),
    (document.getElementById("profile-avatar").style.background =
      e.avatarColor),
    (document.getElementById("profile-name").textContent = e.name),
    (document.getElementById("profile-email").textContent = e.email),
    (document.getElementById("profile-role").textContent =
      e.role.toUpperCase()),
    (document.getElementById("setting-name").value = e.name),
    (document.getElementById("setting-bio").value = e.bio || ""),
    (document.getElementById("setting-phone").value = e.phone || ""),
    (document.getElementById("pref-dark").checked =
      "dark" === FDState.getTheme()),
    (document.getElementById("pref-email").checked = t.emailNotifs),
    (document.getElementById("pref-reminders").checked = t.taskReminders),
    (document.getElementById("pref-digest").checked = t.weeklyDigest),
    (document.getElementById("role-switcher").value = e.id));
});
