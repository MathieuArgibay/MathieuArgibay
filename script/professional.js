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

(() => {
  const links = document.querySelectorAll(".ma-home .ma-nav-links a");
  if (links.length) {
    const currentSection = () => {
      let target = "/";
      for (const id of ["services", "realisations", "contact"]) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top <= 160)
          target = id === "realisations" ? "/portfolio/choice.html" : "/#" + id;
      }
      links.forEach(link => {
        if (link.getAttribute("href") === target) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    };
    window.addEventListener("scroll", currentSection, {passive:true});
    window.addEventListener("pageshow", currentSection);
    currentSection();
  }

  document.querySelectorAll("[data-service]").forEach(link => {
    link.addEventListener("click", () => {
      const field = document.getElementById("contact-service");
      if (field) field.value = link.dataset.service;
    });
  });
  const video = document.querySelector(".ma-gallery video");
  if (video) {
    const clips = document.querySelectorAll(".ma-playlist a");
    clips[0].setAttribute("aria-current","true");
    clips.forEach(clip => clip.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      clips.forEach(item => item.removeAttribute("aria-current"));
      clip.setAttribute("aria-current","true");
      video.src = clip.href;
      video.nextElementSibling.textContent = clip.textContent;
      video.play().catch(() => {});
    }));
  }
  const zoom = document.querySelector(".ma-zoom");
  if (zoom && typeof HTMLDialogElement !== "undefined") {
    const dialog = document.createElement("dialog");
    dialog.className = "ma-viewer";
    dialog.setAttribute("aria-label", "Capture du projet");
    dialog.innerHTML = '<button type="button" aria-label="Fermer la capture">×</button>';
    dialog.append(zoom.querySelector("img").cloneNode());
    document.body.append(dialog);
    zoom.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
    });
    dialog.addEventListener("click", event => {
      if (event.target === dialog || event.target.closest("button")) dialog.close();
    });
  }
})();
