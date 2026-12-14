/* Shared navigation, active-page state and accessible reveal fallback. */
(() => {
  "use strict";
  const button = document.getElementById("menuBtn");
  const panel = document.getElementById("mobilePanel");
  const closeMenu = () => {
    if (!button || !panel) return;
    panel.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
    button.textContent = "MENU";
  };

  if (button && panel) {
    button.addEventListener("click", () => {
      const open = panel.classList.toggle("open");
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "CLOSE" : "MENU";
    });
    panel.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") closeMenu();
    });
    document.addEventListener("click", event => {
      if (panel.classList.contains("open") &&
          !panel.contains(event.target) &&
          !button.contains(event.target)) closeMenu();
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  const current = location.pathname.split("/").filter(Boolean).pop() || "index.html";
  document.querySelectorAll(".navlinks a, .mobilePanel a, .links a, .footlinks a").forEach(link => {
    const href = (link.getAttribute("href") || "").split("?")[0];
    if (href === current || (current === "index.html" && href === "#home")) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });

  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    revealItems.forEach(item => item.classList.add("visible"));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach(item => observer.observe(item));
  }
})();
