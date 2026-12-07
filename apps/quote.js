(() => {
  const form = document.querySelector("#quote-form");
  const card = document.querySelector("[data-quote-card]");
  const portal = document.querySelector("[data-quote-portal]");
  const dialog = document.querySelector("#quote-dialog");
  const dialogHost = document.querySelector("[data-quote-dialog-host]");
  const closeButton = dialog.querySelector("[data-quote-close]");
  const stepButtons = [...document.querySelectorAll("[data-progress]")];
  const project = form.querySelector('[data-quote-step="project"]');
  const contact = form.querySelector('[data-quote-step="contact"]');
  const back = form.querySelector("[data-quote-back]");
  const submit = form.querySelector("[data-quote-submit]");
  const status = document.querySelector("#quote-status");
  const intro = document.querySelector("#quote-intro");
  const modeNote = document.querySelector("#quote-mode");
  const input = (name) => form.elements.namedItem(name);
  const config = window.MurraylineSite;
  const endpoint = config.quoteEndpoint.trim();
  const email = config.email.trim();
  const canDraftEmail = /^[^@\s,?]+@[^@\s,?]+\.[^@\s,?]+$/.test(email);
  const mode = endpoint ? "online" : canDraftEmail ? "email" : "download";
  const withPhotos = mode === "online" && config.acceptQuotePhotos;
  const allowedPhotoTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
  let step = "project";
  let sending = false;
  let opener;

  if (mode === "online") {
    submit.textContent = "Send quote request";
    modeNote.textContent = "Your contact details help us reply to your enquiry.";
  } else if (mode === "email") {
    submit.textContent = "Open email draft";
    modeNote.textContent = "Review and send the draft from your email app.";
  }

  input("photos").disabled = !withPhotos;
  document.querySelector("#quote-attachments").hidden = !withPhotos;

  function showStatus(message, state = "") {
    status.textContent = message;
    status.dataset.state = state;
  }

  function switchStep(next, focus = false) {
    const first = next === "project";
    step = next;
    project.hidden = project.disabled = !first;
    contact.hidden = contact.disabled = first;
    for (const indicator of stepButtons) {
      if (indicator.dataset.progress === next) indicator.setAttribute("aria-current", "step");
      else indicator.removeAttribute("aria-current");
    }
    intro.textContent = first
      ? "Share the location and the work you have in mind."
      : "Add a phone number or email address so we can reply.";
    if (focus) input(first ? "location" : "name").focus();
  }

  function checkText(name) {
    const field = input(name);
    field.setCustomValidity(field.value.trim() ? "" : "Please fill in this field.");
  }

  function validate() {
    if (step === "project") {
      checkText("location");
      checkText("details");
      if (withPhotos) {
        const files = [...input("photos").files];
        const invalid = files.length > 3 || files.some((file) =>
          !allowedPhotoTypes.has(file.type) || file.size < 1 || file.size > 5 * 1024 * 1024);
        input("photos").setCustomValidity(invalid ? "Choose up to three JPG, PNG or WebP files of 5 MB each." : "");
      }
    } else {
      checkText("name");
      const phone = input("phone");
      const value = phone.value.trim();
      const digits = value.replace(/\D/g, "").length;
      let message = "";
      if (!value && !input("email").value.trim()) message = "Enter a phone number or an email address.";
      else if (value && (digits < 6 || digits > 15 || !/^\+?[\d\s().-]+$/.test(value))) message = "Enter a valid phone number, or leave this field blank.";
      phone.setCustomValidity(message);
    }
    return form.reportValidity();
  }

  function requestData() {
    project.disabled = false;
    const data = new FormData(form);
    project.disabled = true;
    for (const [name, value] of [...data]) {
      if (typeof value === "string") data.set(name, value.trim());
    }
    if (withPhotos && !input("photos").files.length) data.delete("photos");
    return data;
  }

  function requestText(data) {
    const labels = [
      ["Full name", "name"], ["Suburb and postcode", "location"], ["Phone", "phone"],
      ["Email", "email"], ["Service", "service"], ["Approximate length in metres", "length"],
    ];
    const lines = labels.map(([label, field]) => label + ": " + (data.get(field) || ""));
    return ["Murrayline Fencing | Wagga Wagga NSW", "Quote request", "", ...lines, "", "Project details", data.get("details")].join("\r\n");
  }

  function download(text) {
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "murrayline-wagga-wagga-quote-request.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function prepareLocalRequest(data) {
    const text = requestText(data);
    if (mode === "email") {
      const recipient = encodeURIComponent(email).replace("%40", "@");
      const href = "mailto:" + recipient + "?subject=" + encodeURIComponent("Wagga Wagga fencing quote") + "&body=" + encodeURIComponent(text);
      if (href.length <= 3800) {
        window.location.href = href;
        showStatus("Your email draft is ready to review and send in your email app.", "success");
        return;
      }
      download(text);
      showStatus("Your request is in Downloads. Attach it to an email addressed to " + email + ".", "success");
    } else {
      download(text);
      showStatus("Your quote request is ready in your downloads.", "success");
    }
  }

  back.addEventListener("click", () => {
    if (sending) return;
    showStatus("");
    switchStep("project", true);
  });

  form.addEventListener("input", (event) => {
    event.target.setCustomValidity?.("");
    if (event.target === input("email")) input("phone").setCustomValidity("");
    if (!sending && status.textContent) showStatus("");
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending || !validate()) return;
    if (step === "project") {
      showStatus("");
      switchStep("contact", true);
      return;
    }
    const data = requestData();
    if (mode !== "online") {
      prepareLocalRequest(data);
      return;
    }

    sending = true;
    submit.disabled = back.disabled = true;
    form.setAttribute("aria-busy", "true");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      showStatus("Sending your request…", "pending");
      const response = await fetch(endpoint, {
        method: "POST",
        body: data,
        signal: controller.signal,
        headers: { Accept: "application/json" },
      });
      if (!response.ok) throw new Error("Quote endpoint rejected the request");
      form.reset();
      switchStep("project", document.activeElement === submit);
      showStatus("Thanks. Your quote request has been received.", "success");
    } catch {
      showStatus("We couldn’t confirm delivery. Your details are still here. Please try again.", "error");
    } finally {
      clearTimeout(timeout);
      sending = false;
      submit.disabled = back.disabled = false;
      form.removeAttribute("aria-busy");
    }
  });

  function isFocusable(element) {
    return element && !element.closest("[inert]") &&
      element.getClientRects().length && getComputedStyle(element).visibility === "visible";
  }

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("a[data-quote-open]");
    if (!trigger || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    if (!sending && trigger.dataset.service && input("service").value !== trigger.dataset.service) {
      input("service").value = trigger.dataset.service;
      showStatus("");
      switchStep("project");
    }
    if (typeof dialog.showModal !== "function" || dialog.open) return;

    event.preventDefault();
    opener = trigger;
    dialogHost.append(card);
    dialog.showModal();
    dialog.scrollTop = 0;
    closeButton.focus({ preventScroll: true });
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    portal.append(card);
    const fallback = document.querySelector(".menu-toggle");
    if (isFocusable(opener)) opener.focus({ preventScroll: true });
    else if (isFocusable(fallback)) fallback.focus({ preventScroll: true });
    else document.querySelector(".header-quote").focus({ preventScroll: true });
  });

  switchStep("project");
})();
