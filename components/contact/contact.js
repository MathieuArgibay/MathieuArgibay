(function () {
  let captchaLoad;
  const fallback = '<p>Le formulaire est temporairement indisponible. <a href="mailto:argibay.mathieu@gmail.com">Contactez-moi par email.</a></p>';

  function loadCaptcha() {
    if (captchaLoad) return captchaLoad;
    captchaLoad = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      const timeout = setTimeout(() => reject(new Error("Délai reCAPTCHA dépassé")), 15000);
      window.onContactCaptchaReady = () => {
        clearTimeout(timeout);
        if (typeof window.grecaptcha?.render === "function") resolve(window.grecaptcha);
        else reject(new Error("API reCAPTCHA indisponible"));
      };
      script.src = "https://www.google.com/recaptcha/api.js?onload=onContactCaptchaReady&render=explicit&hl=fr";
      script.async = true;
      script.onerror = () => {
        clearTimeout(timeout);
        reject(new Error("Chargement reCAPTCHA impossible"));
      };
      document.head.appendChild(script);
    });
    return captchaLoad;
  }

  async function injectContactComponent() {
    const targets = document.querySelectorAll("[data-contact]");
    if (!targets.length) return;
    if (!document.querySelector("link[data-contact-style]")) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "/components/contact/contact.css";
      link.dataset.contactStyle = "true";
      document.head.appendChild(link);
    }
    try {
      const response = await fetch("/components/contact/contact.html");
      if (!response.ok) throw new Error("Composant contact indisponible");
      const html = await response.text();
      targets.forEach(target => {
        const faq = target.querySelector(".ma-faq");
        target.innerHTML = html;
        if (faq) target.querySelector(".contact-block__layout").append(faq);
      });
      if (typeof window.initContactForms !== "function") throw new Error("Script de contact indisponible");
      window.initContactForms();
      if (location.hash === "#contact") document.getElementById("contact")?.scrollIntoView();
    } catch (error) {
      console.error("Chargement du contact :", error);
      targets.forEach(target => {
        const faq = target.querySelector(".ma-faq");
        target.innerHTML = fallback;
        if (faq) target.append(faq);
      });
      return;
    }

    try {
      const api = await loadCaptcha();
      for (const captcha of document.querySelectorAll("[data-contact] .g-recaptcha")) {
        try {
          const widget = api.render(captcha, {
            sitekey: captcha.dataset.sitekey,
            size: captcha.clientWidth > 0 && captcha.clientWidth < 304 ? "compact" : "normal"
          });
          captcha.dataset.widgetId = String(widget);
        } catch (error) {
          console.error("Affichage reCAPTCHA :", error);
          captcha.dataset.failed = "true";
          captcha.textContent = "La vérification anti-spam est indisponible.";
        }
      }
    } catch (error) {
      console.error("Chargement reCAPTCHA :", error);
      document.querySelectorAll("[data-contact] .g-recaptcha").forEach(captcha => {
        captcha.dataset.failed = "true";
        captcha.textContent = "La vérification anti-spam est indisponible.";
      });
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", injectContactComponent, { once: true });
  else injectContactComponent();
})();
