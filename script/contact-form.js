(function () {
  const serviceId = "service_1cjyzga";
  const contactTemplate = "template_cgjz1bk";
  const replyTemplate = "template_u8y4np8";
  const publicKey = "w-BEFMqJhqCDsKvY2";
  const fallback = "Vous pouvez aussi me contacter par email.";
  const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

  function setMessage(form, text, type = "info") {
    const message = form.closest(".contact-block")?.querySelector("[data-contact-message]");
    if (!message) return;
    message.textContent = text;
    message.dataset.type = type;
  }

  function widgetId(captcha) {
    const id = captcha?.dataset.widgetId;
    return id !== undefined && /^\d+$/.test(id) ? Number(id) : null;
  }

  function resetCaptcha(id) {
    try { window.grecaptcha?.reset(id); }
    catch (error) { console.warn("Réinitialisation reCAPTCHA :", error); }
  }

  function errorMessage(error) {
    const status = Number(error?.status);
    if (status === 429) return "Trop de tentatives. Patientez avant de réessayer.";
    if (status === 0 || !status) return "Impossible de joindre le service d’envoi. Vérifiez votre connexion.";
    if (status === 400 || status === 401 || status === 403 || status === 422) return "Le service d’envoi a refusé la demande. Vérifiez de nouveau le reCAPTCHA ou contactez-moi par email.";
    return "Le service d’envoi rencontre une erreur. Réessayez dans quelques instants.";
  }

  function bindContactForm(form) {
    if (form.dataset.bound === "true") return;
    form.dataset.bound = "true";
    const button = form.querySelector('button[type="submit"]');
    const loader = form.closest("[data-contact]")?.querySelector("[data-contact-loader]");
    let submitting = false;
    let sent = false;

    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (submitting || sent) return;
      const name = form.elements.namedItem("name");
      const email = form.elements.namedItem("email");
      const message = form.elements.namedItem("message");
      for (const field of [name, email, message]) {
        field.value = field.value.trim();
      }
      if (!form.reportValidity()) return;

      if (typeof window.emailjs?.send !== "function") {
        setMessage(form, "Le service d’envoi est indisponible. " + fallback, "error");
        return;
      }
      const captcha = form.querySelector(".g-recaptcha");
      const id = widgetId(captcha);
      if (id === null || typeof window.grecaptcha?.getResponse !== "function") {
        setMessage(form, captcha?.dataset.failed === "true" ?
          "La protection anti-spam n’a pas pu être chargée. " + fallback :
          "La protection anti-spam est en cours de chargement. Réessayez dans quelques instants.", "error");
        return;
      }
      let token;
      try { token = window.grecaptcha.getResponse(id); }
      catch (error) {
        setMessage(form, "La vérification anti-spam est indisponible. " + fallback, "error");
        return;
      }
      if (!token) {
        setMessage(form, "Merci de valider la vérification anti-spam.", "error");
        return;
      }

      submitting = true;
      if (button) button.disabled = true;
      form.setAttribute("aria-busy", "true");
      if (loader) loader.style.display = "flex";
      setMessage(form, "Envoi du message…");
      const values = { name: name.value, email: email.value, message: message.value };
      try {
        await window.emailjs.send(serviceId, contactTemplate, {
          ...values,
          "g-recaptcha-response": token
        }, { publicKey });
        sent = true;
        setMessage(form, "Votre message a été transmis.", "success");
        form.reset();
        resetCaptcha(id);
        // EmailJS limite les requêtes à une par seconde. La confirmation est
        // indépendante de la réussite du message principal.
        try {
          await delay(1100);
          await window.emailjs.send(serviceId, replyTemplate, {
            user_name: values.name,
            user_email: values.email
          }, { publicKey });
        } catch (error) {
          console.warn("Accusé de réception non envoyé :", error?.status);
        }
        window.location.assign("/confirmation.html");
      } catch (error) {
        if (sent) {
          setMessage(form, "Votre message a été transmis.", "success");
          return;
        }
        console.error("Échec EmailJS :", error?.status, error?.text || error?.message);
        setMessage(form, errorMessage(error) + " " + fallback, "error");
        resetCaptcha(id);
      } finally {
        submitting = false;
        form.removeAttribute("aria-busy");
        if (button) button.disabled = sent;
        if (loader) loader.style.display = "none";
      }
    });
  }

  window.initContactForms = () => document.querySelectorAll("[data-contact-form]").forEach(bindContactForm);
})();
