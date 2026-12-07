(() => {
  const list = document.querySelector("[data-material-tabs]");
  const tabs = [...list.querySelectorAll("[data-panel]")];
  const panels = tabs.map((tab) => document.getElementById(tab.dataset.panel));

  const vertical = window.matchMedia("(min-width: 1051px)");
  list.setAttribute("role", "tablist");
  function updateOrientation() {
    list.setAttribute("aria-orientation", vertical.matches ? "vertical" : "horizontal");
  }
  vertical.addEventListener("change", updateOrientation);
  updateOrientation();
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
  });

  function activate(index, moveFocus = false) {
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
    if (moveFocus) tabs[index].focus({ preventScroll: true });
    list.dispatchEvent(new Event("servicechange"));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activate(index));
    tab.addEventListener("keydown", (event) => {
      let next = index;
      if (event.key === "ArrowRight" || (vertical.matches && event.key === "ArrowDown")) next = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft" || (vertical.matches && event.key === "ArrowUp")) next = (index + tabs.length - 1) % tabs.length;
      else if (event.key === "Home") next = 0;
      else if (event.key === "End") next = tabs.length - 1;
      else return;
      event.preventDefault();
      activate(next, true);
    });
  });

  activate(0);
  list.hidden = false;
  document.querySelector(".materials").classList.add("materials-enhanced");
})();
