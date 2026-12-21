(() => {
  const button = document.querySelector(".ma-theme");
  if (button) {
    const apply = light => {
      document.body.dataset.maTheme = light ? "light" : "dark";
      button.textContent = light ? "☾" : "☀";
      button.setAttribute("aria-pressed", String(light));
      button.setAttribute("aria-label", light ? "Activer le thème sombre" : "Activer le thème clair");
    };
    let light = false;
    try { light = localStorage.getItem("ma-theme") === "light"; } catch {}
    apply(light);
    button.addEventListener("click", () => {
      light = !light; apply(light);
      try { localStorage.setItem("ma-theme", light ? "light" : "dark"); } catch {}
    });
  }
  document.querySelectorAll(".filter-btn").forEach(button => {
    button.setAttribute("aria-pressed", String(button.classList.contains("filter-btn--active")));
    button.addEventListener("click", () => document.querySelectorAll(".filter-btn").forEach(b => b.setAttribute("aria-pressed", String(b === button))));
  });
})();