document.addEventListener("DOMContentLoaded", () => {
  "function" == typeof initTheme && initTheme();
  const e = document.getElementById("featureSearchInput"),
    t = document.getElementById("clearSearchBtn"),
    n = document.getElementById("resetSearchBtn"),
    l = document.querySelectorAll(".fd-feature-detail-section"),
    o = document.getElementById("noFeaturesFound"),
    r = document.querySelectorAll(".fd-feature-nav-link");
  if (e && l.length > 0) {
    function filterFeatures(e) {
      const n = e.toLowerCase().trim();
      let a = 0;
      (l.forEach((e) => {
        const t = (
            e.innerText +
            " " +
            (e.dataset.keywords || "")
          ).toLowerCase(),
          l = !n || t.includes(n);
        ((e.style.display = l ? "" : "none"), l && a++);
      }),
        o && (o.style.display = 0 === a ? "block" : "none"),
        t && (t.style.display = n ? "block" : "none"),
        r.forEach((e) => {
          const t = e.getAttribute("href")?.replace("#", ""),
            n = document.getElementById(t);
          n && (e.style.display = "none" === n.style.display ? "none" : "flex");
        }));
    }
    (e.addEventListener("input", (e) => filterFeatures(e.target.value)),
      t?.addEventListener("click", () => {
        ((e.value = ""), filterFeatures(""), e.focus());
      }),
      n?.addEventListener("click", () => {
        ((e.value = ""), filterFeatures(""));
      }),
      window.addEventListener("scroll", () => {
        let e = "";
        (l.forEach((t) => {
          if ("none" === t.style.display) return;
          const n = t.offsetTop - 150;
          window.scrollY >= n && (e = t.getAttribute("id"));
        }),
          r.forEach((t) => {
            (t.classList.remove("active"),
              t.getAttribute("href") === "#" + e && t.classList.add("active"));
          }));
      }));
  }
});
