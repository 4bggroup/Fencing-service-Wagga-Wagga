(() => {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const header = document.querySelector(".site-header");
  const links = [...document.querySelectorAll(".site-nav a:not(.button)")];
  const sections = [...document.querySelectorAll("main > section")];
  let queued = false;
  let previousSection;

  function update() {
    queued = false;
    let current = "";
    const threshold = header.offsetHeight + 40;
    for (const section of sections) {
      if (section.getBoundingClientRect().top > threshold) break;
      current = section.id;
    }
    if (current !== previousSection) {
      previousSection = current;
      for (const link of links) {
        if (link.hash === "#" + current) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }

    if (!preference.matches) {
      const range = document.documentElement.scrollHeight - window.innerHeight;
      const progress = range ? Math.min(1, Math.max(0, scrollY / range)) : 0;
      header.style.setProperty("--page-progress", progress);
    }
  }

  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }

  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  document.addEventListener("toggle", queue, true);
  document.querySelector("[data-material-tabs]").addEventListener("servicechange", queue);
  queue();

  if (preference.matches || !("IntersectionObserver" in window)) return;
  const appear = new IntersectionObserver((records) => {
    for (const record of records) {
      if (!record.isIntersecting) continue;
      record.target.classList.remove("entrance-wait");
      record.target.classList.add("entrance-visible");
      appear.unobserve(record.target);
    }
  }, { rootMargin: "0px 0px 20px 0px" });

  for (const element of document.querySelectorAll("[data-enter]")) {
    if (element.getBoundingClientRect().top > innerHeight + 20) {
      element.classList.add("entrance-wait");
      appear.observe(element);
    }
  }
})();
