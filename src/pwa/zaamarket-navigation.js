(() => {
  "use strict";
  const links = [
    ["Accueil", "zaamarket.html"],
    ["À propos", "zaamarket-apropos.html"],
    ["Catégories", "zaamarket-categories.html"],
    ["Notre approche", "zaamarket-approche.html"],
    ["Services", "zaamarket-services.html"],
    ["Vendeurs", "zaamarket-vendeurs.html"],
    ["Mon panier", "zaamarket-panier.html"],
    ["Groupe ADDIBA", "index.html"]
  ];

  function init() {
    const header = document.querySelector("body.zaamarket-page > header.zaamarket-site-header");
    if (!header || header.dataset.navigationReady === "true") return;
    header.dataset.navigationReady = "true";

    const inner = document.createElement("div");
    inner.className = "zaamarket-header-inner";

    const logo = document.createElement("a");
    logo.className = "logo";
    logo.href = "./zaamarket.html";
    logo.setAttribute("aria-label", "ZAAMARKET, accueil");
    logo.append(document.createTextNode("ZAA"));
    const accent = document.createElement("span");
    accent.textContent = "MARKET";
    logo.append(accent);

    const toggle = document.createElement("button");
    toggle.className = "market-menu-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-controls", "zaamarket-main-navigation");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
    for (let i = 0; i < 3; i += 1) toggle.append(document.createElement("span"));

    const nav = document.createElement("nav");
    nav.className = "main-nav";
    nav.id = "zaamarket-main-navigation";
    nav.setAttribute("aria-label", "Navigation ZAAMARKET");
    const current = decodeURIComponent(location.pathname.split("/").pop() || "zaamarket.html");
    for (const [label, href] of links) {
      const link = document.createElement("a");
      link.href = "./" + href;
      link.textContent = label;
      if (href === current) link.setAttribute("aria-current", "page");
      nav.append(link);
    }

    inner.append(logo, toggle, nav);
    header.replaceChildren(inner);

    const setOpen = (open) => {
      header.classList.toggle("menu-open", open);
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      document.body.style.overflow = open ? "hidden" : "";
    };

    toggle.addEventListener("click", () => {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 1051px)").matches) setOpen(false);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();
