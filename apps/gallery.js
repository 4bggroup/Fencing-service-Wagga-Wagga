(() => {
  const dialog = document.querySelector(".style-dialog");
  if (typeof dialog.showModal !== "function") return;

  const cards = [...document.querySelectorAll("[data-gallery-image]")];
  const image = dialog.querySelector(".dialog-photo");
  const title = dialog.querySelector("h2");
  const description = dialog.querySelector(".dialog-description");
  const position = dialog.querySelector(".dialog-position");
  const closeButton = dialog.querySelector(".dialog-close");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let origin;
  let active = 0;
  let transition;

  function show(index, animate = false) {
    active = (index + cards.length) % cards.length;
    const card = cards[active];
    title.textContent = card.dataset.title;
    description.textContent = card.dataset.description;
    image.src = card.href;
    image.alt = card.querySelector("img").alt;
    image.width = card.querySelector("img").width;
    image.height = card.querySelector("img").height;
    position.textContent = (active + 1) + " of " + cards.length;
    transition?.cancel();
    if (animate && !reducedMotion.matches && typeof image.animate === "function") {
      transition = image.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 250, easing: "ease-out" });
    }
  }

  cards.forEach((card, index) => {
    card.addEventListener("click", (event) => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      origin = card;
      show(index);
      dialog.showModal();
      closeButton.focus();
    });
  });

  dialog.querySelectorAll("[data-gallery-step]").forEach((button) => {
    button.addEventListener("click", () => show(active + Number(button.dataset.galleryStep), true));
  });
  dialog.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    show(active + (event.key === "ArrowRight" ? 1 : -1), true);
  });
  closeButton.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const bounds = dialog.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
  });
  dialog.addEventListener("close", () => origin?.focus({ preventScroll: true }));
})();
