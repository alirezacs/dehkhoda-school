/* Shared day/night theme for every page (index + pages shown inside the modal iframe).
   Loaded in <head> so the correct theme is applied before the first paint. */
(() => {
  const KEY = "dekhoda-school-theme";
  const root = document.documentElement;
  const embedded = window.self !== window.top;
  let theme = "light";

  try { theme = localStorage.getItem(KEY) === "dark" ? "dark" : "light"; } catch (e) {}
  if (embedded) root.classList.add("is-embedded");

  function syncToggle() {
    const btn = document.getElementById("themeToggle");
    if (!btn) return;
    const dark = theme === "dark";
    btn.innerHTML = dark ? "☀️ <span>حالت روز</span>" : "🌙 <span>حالت شب</span>";
    btn.setAttribute("aria-label", dark ? "فعال‌کردن حالت روز" : "فعال‌کردن حالت شب");
  }

  function paint(next) {
    theme = next === "dark" ? "dark" : "light";
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "dark" ? "#0b1523" : "#173b62");
    syncToggle();
  }

  function set(next, opts = {}) {
    paint(next);
    if (opts.save !== false) { try { localStorage.setItem(KEY, theme); } catch (e) {} }
    if (!embedded && opts.broadcast !== false) {
      document.querySelectorAll("iframe").forEach(f => {
        try { f.contentWindow.postMessage({ type: "dekhoda-theme", theme }, "*"); } catch (e) {}
      });
    }
  }

  paint(theme);
  window.DekhodaTheme = { get: () => theme, set, toggle: () => set(theme === "dark" ? "light" : "dark") };

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data || typeof data !== "object") return;
    // inside the modal: follow the parent page
    if (embedded && event.source === window.parent && data.type === "dekhoda-theme") {
      set(data.theme, { broadcast: false });
    }
    // on the main page: answer a freshly loaded modal page
    if (!embedded && data.type === "dekhoda-request-theme" && event.source) {
      event.source.postMessage({ type: "dekhoda-theme", theme }, "*");
    }
  });

  // another tab (or same-origin frame) changed the theme
  window.addEventListener("storage", (event) => {
    if (event.key === KEY && event.newValue) paint(event.newValue);
  });

  document.addEventListener("DOMContentLoaded", () => {
    syncToggle();
    document.getElementById("themeToggle")?.addEventListener("click", () => window.DekhodaTheme.toggle());

    if (!embedded) return;
    window.parent.postMessage({ type: "dekhoda-request-theme" }, "*");
    const close = () => window.parent.postMessage({ type: "dekhoda-close-modal" }, "*");
    // the "back to home" links would load the whole site inside the frame: close the modal instead
    document.querySelectorAll(".directory-back, .back-home").forEach(a =>
      a.addEventListener("click", (e) => { e.preventDefault(); close(); }));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") close(); });
  });
})();
