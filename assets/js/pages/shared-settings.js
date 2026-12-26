async function saveProfile() {
  const e = FDState.getCurrentUser();
  const t = document.getElementById("setting-name").value.trim() || e.name,
    n = document.getElementById("setting-bio").value.trim(),
    o = document.getElementById("setting-phone").value.trim();
  ((e.name = t), (e.bio = n), (e.phone = o));
  if ("undefined" != typeof FDApi && FDApi.isAuthenticated()) {
    try {
      const s = await FDApi.profile.update({ name: t, bio: n, phone: o }),
        r = { ...e, ...(s?.user || (s?.id ? s : {})) };
      (FDApi.setStoredUser(r),
        FDState.setCurrentUser(r),
        (document.getElementById("profile-name").textContent = r.name),
        document
          .querySelectorAll("[data-fd-user-name]")
          .forEach((e) => (e.textContent = r.name)),
        FDToast.success(
          "Profile Saved",
          "Your profile information has been updated.",
        ));
    } catch (e) {
      FDToast.error(
        "Save Failed",
        e.message || "Could not update profile information.",
      );
    }
    return;
  }
  (FDState.setCurrentUser(e),
    FDToast.success(
      "Profile Saved",
      "Your profile information has been updated.",
    ),
    (document.getElementById("profile-name").textContent = e.name));
}
async function updatePassword(e, t, n) {
  const o =
      e ??
      (document.getElementById("setting-current-password")?.value ||
        document.getElementById("current-password")?.value ||
        ""),
    s =
      t ??
      (document.getElementById("setting-new-password")?.value ||
        document.getElementById("new-password")?.value ||
        ""),
    r =
      n ??
      (document.getElementById("setting-confirm-password")?.value ||
        document.getElementById("confirm-password")?.value ||
        s);
  if (!o || !s)
    return void FDToast.error(
      "Validation Error",
      "Please enter your current and new password.",
    );
  if (s !== r)
    return void FDToast.error(
      "Validation Error",
      "New passwords do not match.",
    );
  if ("undefined" != typeof FDApi && FDApi.isAuthenticated()) {
    try {
      (await FDApi.profile.updatePassword({
        current_password: o,
        password: s,
        password_confirmation: r,
      }),
        FDToast.success(
          "Password Updated",
          "Your password has been changed.",
        ));
    } catch (e) {
      FDToast.error(
        "Password Update Failed",
        e.message || "Could not update password.",
      );
    }
  }
}
function toggleDark(e) {
  (FDState.setTheme(e ? "dark" : "light"),
    FDToast.info("Theme Changed", `Switched to ${e ? "dark" : "light"} mode.`));
}
async function savePref(key, val) {
  FDState.setPref(key, val);
  if (typeof FDApi !== "undefined" && FDApi.isAuthenticated()) {
    try {
      await FDApi.profile.updatePreferences(FDState.getPrefs());
    } catch (err) {
      console.warn("[FlowDesk] Could not sync preferences:", err);
    }
  }
  FDToast.success("Preference Saved", `${key} has been updated.`);
}
function renderProfileSettings(e) {
  if (!e) return;
  ((document.getElementById("profile-avatar").textContent = e.avatar || "U"),
    (document.getElementById("profile-avatar").style.background =
      e.avatarColor || "var(--fd-grad-primary)"),
    (document.getElementById("profile-name").textContent = e.name || ""),
    (document.getElementById("profile-email").textContent = e.email || ""),
    (document.getElementById("profile-role").textContent = (
      e.role || "member"
    ).toUpperCase()),
    (document.getElementById("setting-name").value = e.name || ""),
    (document.getElementById("setting-bio").value = e.bio || ""),
    (document.getElementById("setting-phone").value = e.phone || ""));
  const t = document.getElementById("role-switcher");
  if (t) {
    const n = FDState.getUsers();
    (n.length &&
      (t.innerHTML = n
        .map(
          (e) =>
            `<option value="${e.id}">${(e.role || "member").charAt(0).toUpperCase() + (e.role || "member").slice(1)} — ${e.name}</option>`,
        )
        .join("")),
      (t.value = e.id));
  }
}
document.addEventListener("fd:synced", () => {
  renderProfileSettings(FDState.getCurrentUser());
});
document.addEventListener("DOMContentLoaded", async () => {
  const e = FDState.getCurrentUser(),
    t = FDState.getPrefs();
  (renderProfileSettings(e),
    (document.getElementById("pref-dark").checked =
      "dark" === FDState.getTheme()),
    (document.getElementById("pref-email").checked = t.emailNotifs),
    (document.getElementById("pref-reminders").checked = t.taskReminders),
    (document.getElementById("pref-digest").checked = t.weeklyDigest));
  if ("undefined" != typeof FDApi && FDApi.isAuthenticated()) {
    try {
      const n = await FDApi.profile.get(),
        o = n?.user || (n?.id ? n : null);
      if (o) {
        const s = { ...e, ...o };
        (FDApi.setStoredUser(s),
          FDState.setCurrentUser(s),
          renderProfileSettings(s));
      }
    } catch (e) {
      console.warn("[FlowDesk] Could not refresh profile from API:", e);
    }
  }
});
