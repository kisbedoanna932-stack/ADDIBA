(() => {
  "use strict";
  const GLOBAL = [
    ["Accueil", "index.html"], ["À propos", "a-propos.html"],
    ["Vision et mission", "mission.html"], ["Nos marques", "nos-marques.html"],
    ["Projets", "projets.html"], ["Domaines", "domaines.html"],
    ["Contact", "contact.html"], ["Espace fondateur", "connexion.html"],
    ["Espace entreprise", "connexion.html"], ["Inscrire une entreprise", "inscription.html"]
  ];
  const BRAND = {
    ZAAMARKET: [
      ["Accueil ZAAMARKET","zaamarket.html"],["À propos","zaamarket-apropos.html"],
      ["Notre approche","zaamarket-approche.html"],["Catégories","zaamarket-categories.html"],
      ["Services","zaamarket-services.html"],["Vendeurs","zaamarket-vendeurs.html"],
      ["Panier","zaamarket-panier.html"],["Groupe ADDIBA","index.html"]
    ],
    ALTEVA: [
      ["Accueil ALTEVA","alteva.html"],["À propos","alteva-apropos.html"],
      ["Vision","alteva-vision.html"],["Domaines","alteva-domaines.html"],
      ["Outils","alteva-outils.html"],["Studio web","alteva-studio-web.html"],
      ["Laboratoire IA","alteva-laboratoire-ia.html"],["Cybersécurité","alteva-audit-cybersecurite.html"],
      ["Atelier mobile","alteva-atelier-mobile.html"],["Processus atelier","alteva-atelier-processus.html"],["Recherche","alteva-carnet-recherche.html"],
      ["Demande de service","alteva-demande.html"],["Espace client","alteva-espace-client.html"],["Groupe ADDIBA","index.html"]
    ],
    TURINEX: [
      ["Accueil TURINEX","turinex.html"],["À propos","turinex-apropos.html"],
      ["Solutions","turinex-solutions.html"],["Activités","turinex-activites.html"],
      ["Opérations","turinex-operations.html"],["Engagements","turinex-engagement.html"],
      ["Parcours & demandes","turinex-parcours.html"],["Espace client","turinex-espace-client.html"],["Groupe ADDIBA","index.html"]
    ]
  };
  const PRIVATE = new Set([
    "dashboard.html","espace-fondateur.html","espace-entreprise.html","espace-partenaires.html",
    "messages.html","marques.html","zaamarket-gestion.html","zaamarket-commandes.html",
    "zaamarket-espace-vendeur.html","alteva-gestion.html","alteva-espace-client.html",
    "alteva-espace-travail.html","turinex-gestion.html","turinex-espace-client.html",
    "attente-validation.html","demande-attente.html"
  ]);
  const page = decodeURIComponent(location.pathname.split("/").pop() || "index.html");
  const brand = page.startsWith("zaamarket-") || page === "zaamarket.html" ? "ZAAMARKET"
    : page.startsWith("alteva-") || page === "alteva.html" ? "ALTEVA"
    : page.startsWith("turinex-") || page === "turinex.html" ? "TURINEX" : null;

  function loadStyle(path) {
    if ([...document.querySelectorAll('link[rel="stylesheet"]')].some(link => link.getAttribute("href")?.includes(path))) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "./src/pwa/" + path;
    document.head.append(link);
  }
  function init() {
    loadStyle("addiba-navigation.css");
    loadStyle("addiba-mobile.css");
    loadStyle("addiba-brand-polish.css");
    const header = document.querySelector("body > header, body > .site-header");
    if (!header || PRIVATE.has(page)) return;
    header.classList.add("addiba-global-header");
    let nav = header.querySelector(":scope > nav, nav, .main-nav, #mainNav");
    if (!nav) {
      nav = document.createElement("nav");
      header.append(nav);
    }
    const links = brand ? BRAND[brand] : GLOBAL;
    nav.innerHTML = links.map(([label, href]) =>
      '<a href="' + href + '"' + (page === href ? ' class="is-current" aria-current="page"' : "") + ">" + label + "</a>"
    ).join("");
    nav.classList.add("addiba-global-nav");
    if (!nav.id) nav.id = "addiba-global-menu";
    let toggle = header.querySelector(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle, .toggle");
    if (!toggle) {
      toggle = document.createElement("button");
      toggle.type = "button";
      toggle.textContent = "☰";
      (nav.parentElement || header).insertBefore(toggle, nav);
    }
    toggle.classList.add("addiba-global-toggle");
    /* Place le bouton directement dans le header : il ne dépend plus de la hauteur du menu. */
    if (toggle.parentElement !== header) header.appendChild(toggle);
    toggle.textContent = "☰";
    toggle.type = "button";
    toggle.setAttribute("aria-controls", nav.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
    const close = () => {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Ouvrir le menu");
      toggle.textContent = "☰";
    };
    if (!toggle.dataset.addibaBound) {
      toggle.dataset.addibaBound = "1";
      toggle.addEventListener("click", () => {
        const open = nav.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", String(open));
        toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
        toggle.textContent = open ? "×" : "☰";
      });
      nav.addEventListener("click", event => { if (event.target.closest("a")) close(); });
      document.addEventListener("keydown", event => { if (event.key === "Escape") close(); });
      document.addEventListener("click", event => {
        if (toggle.getAttribute("aria-expanded") === "true" && !toggle.contains(event.target) && !nav.contains(event.target)) close();
      });
      window.addEventListener("resize", () => {
        if (window.matchMedia("(min-width: 1101px)").matches) close();
      });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();