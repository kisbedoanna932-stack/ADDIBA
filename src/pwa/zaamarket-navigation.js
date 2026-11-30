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
    const header = document.querySelector("body.zaamarket-page > header");
    if (!header) return;
    header.classList.add("site-header", "zaamarket-site-header");
    header.replaceChildren();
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
    for (let i=0;i<3;i++) toggle.append(document.createElement("span"));
    const nav = document.createElement("nav");
    nav.className = "main-nav";
    nav.id = "zaamarket-main-navigation";
    nav.setAttribute("aria-label", "Navigation ZAAMARKET");
    const current = decodeURIComponent(location.pathname.split("/").pop() || "zaamarket.html");
    for (const [label, href] of links) {
      const a = document.createElement("a");
      a.href = "./" + href;
      a.textContent = label;
      if (href === current) a.setAttribute("aria-current", "page");
      nav.append(a);
    }
    inner.append(logo, toggle, nav);
    header.append(inner);
    const close = () => {
      header.classList.remove("menu-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Ouvrir le menu");
      document.body.style.overflow = "";
    };
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      header.classList.toggle("menu-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      document.body.style.overflow = open ? "hidden" : "";
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) close();
    });
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && header.classList.contains("menu-open")) {
        close();
        toggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.matchMedia("(min-width: 1051px)").matches) close();
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();