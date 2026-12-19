(() => {
  const header = document.querySelector(".finance-reference-header");
  const nav = document.querySelector("#finance-navigation");
  const menu = header?.querySelector(".finance-menu-toggle");
  const bell = header?.querySelector(".finance-notification-button");
  const panel = header?.querySelector("#finance-notification-panel");
  if (menu && nav) {
    menu.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      menu.setAttribute("aria-expanded", String(open));
      menu.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) {
        nav.classList.remove("is-open");
        menu.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-label", "Ouvrir le menu");
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 720) {
        nav.classList.remove("is-open");
        menu.setAttribute("aria-expanded", "false");
        menu.setAttribute("aria-label", "Ouvrir le menu");
      }
    });
  }
  if (bell && panel) {
    const close = () => {
      panel.hidden = true;
      bell.setAttribute("aria-expanded", "false");
    };
    bell.addEventListener("click", event => {
      event.preventDefault();
      event.stopPropagation();
      panel.hidden = !panel.hidden;
      bell.setAttribute("aria-expanded", String(!panel.hidden));
    });
    document.addEventListener("click", event => {
      if (!panel.hidden && !panel.contains(event.target) && !bell.contains(event.target)) close();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape") close();
    });
  }
})();