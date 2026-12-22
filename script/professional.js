(() => {
  const buttons = document.querySelectorAll(".ma-theme");
  const apply = light => {
    document.body.dataset.maTheme = light ? "light" : "dark";
    buttons.forEach(button => {
      button.textContent = light ? "☾" : "☀";
      button.setAttribute("aria-pressed", String(light));
      button.setAttribute("aria-label", light ? "Activer le thème sombre" : "Activer le thème clair");
      button.title = button.getAttribute("aria-label");
    });
  };
  let light = false;
  try { light = localStorage.getItem("ma-theme") === "light"; } catch {}
  apply(light);
  buttons.forEach(button => button.addEventListener("click", () => {
    light = !light;
    apply(light);
    try { localStorage.setItem("ma-theme", light ? "light" : "dark"); } catch {}
  }));
  window.addEventListener("storage", event => {
    if (event.key === "ma-theme" || event.key === null) {
      light = event.newValue === "light";
      apply(light);
    }
  });
  document.querySelectorAll(".filter-btn").forEach(button => {
    button.setAttribute("aria-pressed", String(button.classList.contains("filter-btn--active")));
    button.addEventListener("click", () => document.querySelectorAll(".filter-btn").forEach(b => b.setAttribute("aria-pressed", String(b === button))));
  });
})();
