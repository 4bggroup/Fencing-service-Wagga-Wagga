(() => {
  const header = document.querySelector(".site-header");
  const navigation = document.querySelector(".site-nav");
  const menuButton = document.querySelector(".menu-toggle");
  const menuLabel = menuButton.querySelector(".menu-label");
  const mobileLayout = window.matchMedia("(max-width: 900px)");

  function setMenu(open, restoreFocus = false) {
    navigation.toggleAttribute("data-open", open);
    navigation.inert = mobileLayout.matches && !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuLabel.textContent = open ? "Close" : "Menu";
    if (restoreFocus) menuButton.focus();
  }

  header.classList.add("nav-enhanced");
  menuButton.hidden = false;
  setMenu(false);
  menuButton.addEventListener("click", () => setMenu(!navigation.hasAttribute("data-open")));
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a") && mobileLayout.matches) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.hasAttribute("data-open")) setMenu(false, true);
  });
  document.addEventListener("click", (event) => {
    if (navigation.hasAttribute("data-open") && !header.contains(event.target)) setMenu(false);
  });
  mobileLayout.addEventListener("change", () => setMenu(false));

  const quoteBar = document.querySelector(".mobile-quote-bar");
  const quoteSection = document.querySelector("#quote");
  const footer = document.querySelector(".site-footer");
  const contact = footer.querySelector("[data-contact]");
  const config = window.MurraylineSite;
  const phone = config.phone.trim();
  const dialNumber = phone.replace(/[^+\d]/g, "");
  const hasPhone = /^\+?\d{6,15}$/.test(dialNumber);
  const email = config.email.trim();
  const hasEmail = /^[^@\s,?]+@[^@\s,?]+\.[^@\s,?]+$/.test(email);

  if (hasPhone) {
    const dialAddress = "tel:" + dialNumber;
    for (const call of document.querySelectorAll("[data-call]")) {
      call.href = dialAddress;
      call.setAttribute("aria-label", "Call " + phone);
      call.hidden = false;
    }
    contact.querySelector("[data-contact-phone]").textContent = phone;
    quoteBar.setAttribute("data-has-phone", "");
  }
  if (hasEmail) {
    const emailLink = contact.querySelector("[data-contact-email]");
    emailLink.href = "mailto:" + encodeURIComponent(email).replace("%40", "@");
    emailLink.textContent = email;
    emailLink.hidden = false;
  }
  contact.hidden = !hasPhone && !hasEmail;

  if ("IntersectionObserver" in window) {
    const visibleTargets = new Set();
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) visibleTargets.add(entry.target);
        else visibleTargets.delete(entry.target);
      }
      quoteBar.hidden = visibleTargets.size > 0;
    }, { rootMargin: "0px 0px -68px 0px" });
    observer.observe(quoteSection);
    observer.observe(footer);
    observer.observe(document.querySelector(".hero .button"));
  }
})();
