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
      ["Accueil ZAAMARKET", "zaamarket.html"], ["À propos", "zaamarket-apropos.html"],
      ["Notre approche", "zaamarket-approche.html"], ["Catégories", "zaamarket-categories.html"],
      ["Services", "zaamarket-services.html"], ["Vendeurs", "zaamarket-vendeurs.html"],
      ["Panier", "zaamarket-panier.html"], ["Groupe ADDIBA", "index.html"]
    ],
    ALTEVA: [
      ["Accueil ALTEVA", "alteva.html"], ["À propos", "alteva-apropos.html"],
      ["Domaines", "alteva-domaines.html"], ["Vision & engagement", "alteva-vision.html"],
      ["Faire une demande", "alteva-demande.html"], ["Studio ALTEVA", "alteva-outils.html"],
      ["Studio Web", "alteva-studio-web.html"], ["Atelier mobile", "alteva-atelier-mobile.html"],
      ["Laboratoire IA", "alteva-laboratoire-ia.html"], ["Cybersécurité", "alteva-audit-cybersecurite.html"],
      ["Atelier processus", "alteva-atelier-processus.html"], ["Carnet de recherche", "alteva-carnet-recherche.html"],
      ["Espace client", "alteva-espace-client.html"], ["Groupe ADDIBA", "index.html"]
    ],
    TURINEX: [
      ["Accueil TURINEX", "turinex.html"], ["À propos", "turinex-apropos.html"],
      ["Activités", "turinex-activites.html"], ["Engagements", "turinex-engagement.html"],
      ["Solutions", "turinex-solutions.html"], ["Parcours & demandes", "turinex-parcours.html"],
      ["Opérations", "turinex-operations.html"], ["Espace client", "turinex-espace-client.html"],
      ["Groupe ADDIBA", "index.html"]
    ]
  };

  const PRIVATE = new Set([
    "dashboard.html", "espace-fondateur.html", "espace-entreprise.html", "espace-partenaires.html",
    "messages.html", "marques.html", "zaamarket-gestion.html", "zaamarket-commandes.html",
    "zaamarket-espace-vendeur.html", "alteva-gestion.html", "alteva-espace-client.html",
    "alteva-espace-travail.html", "turinex-gestion.html", "turinex-espace-client.html",
    "attente-validation.html", "demande-attente.html"
  ]);

  const page = decodeURIComponent(location.pathname.split("/").pop() || "index.html");
  const brand = page.startsWith("zaamarket-") || page === "zaamarket.html" ? "ZAAMARKET"
    : page.startsWith("alteva-") || page === "alteva.html" ? "ALTEVA"
    : page.startsWith("turinex-") || page === "turinex.html" ? "TURINEX" : null;

  function loadStyle(path) {
    const versions = {
      "addiba-navigation.css": "20261130-menu-4",
      "addiba-mobile.css": "20261130-menu-4",
      "addiba-brand-polish.css": "20261130-menu-4",
      "zaamarket-addiba-theme.css": "20261130-6",
      "addiba-alteva-layout.css": "20261130-brand-1"
    };
    const versionedHref = "./src/pwa/" + path + (versions[path] ? "?v=" + versions[path] : "");
    const existing = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .find(link => link.getAttribute("href")?.includes(path));
    if (existing) {
      if (versions[path] && !existing.getAttribute("href")?.includes("v=" + versions[path])) {
        existing.setAttribute("href", versionedHref);
      }
      return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = versionedHref;
    document.head.append(link);
  }

  function init() {
    // Appliquer l'identité propre à ZAAMARKET sur toutes ses pages sans remplacer ses menus natifs.
    if (brand === "ZAAMARKET") {
      document.body.classList.add("zaamarket-page");
      loadStyle("zaamarket-addiba-theme.css");
      loadStyle("addiba-alteva-layout.css");
      return;
    }

    document.body.classList.toggle("addiba-brand-group", brand === null);
    document.body.classList.toggle("addiba-brand-alteva", brand === "ALTEVA");
    document.body.classList.toggle("addiba-brand-turinex", brand === "TURINEX");
    loadStyle("addiba-navigation.css");
    loadStyle("addiba-mobile.css");
    loadStyle("addiba-brand-polish.css");

    const header = document.querySelector("body > header, body > .site-header");
    if (!header || (PRIVATE.has(page) && brand !== "ALTEVA" && brand !== "TURINEX")) return;

    header.classList.add("addiba-global-header");
    const container = header.querySelector(":scope > .wrap.nav, :scope > .nav, :scope > .container, :scope > .header-inner, :scope > .bar")
      || header;

    let nav = container.querySelector(":scope > nav, nav.addiba-global-nav, .main-nav, #mainNav");
    if (!nav) {
      nav = document.createElement("nav");
      container.append(nav);
    }

    /* Conserver impérativement les liens propres à chaque page.
       Ne créer des liens de secours que si la page ne possède aucun lien de navigation. */
    if (!nav.querySelector("a")) {
      const links = brand ? BRAND[brand] : GLOBAL;
      nav.innerHTML = links.map(([label, href]) =>
        '<a href="' + href + '">' + label + "</a>"
      ).join("");
    }
    nav.querySelectorAll("a[href]").forEach(link => {
      const target = new URL(link.getAttribute("href"), location.href);
      const samePath = target.pathname.replace(/\/$/, "") === location.pathname.replace(/\/$/, "");
      const samePage = samePath && (
        !target.hash ||
        (location.hash ? target.hash === location.hash : target.hash === "#accueil")
      );
      if (samePage) {
        link.classList.add("is-current");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("is-current");
        link.removeAttribute("aria-current");
      }
    });
    nav.classList.add("addiba-global-nav");
    nav.setAttribute("aria-label", brand ? "Navigation " + brand : "Navigation ADDIBA");
    nav.setAttribute("aria-hidden", "true");
    if (!nav.id) nav.id = "addiba-global-menu";

    let toggle = container.querySelector(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle")
      || header.querySelector(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle");
    if (!toggle) {
      toggle = document.createElement("button");
      container.insertBefore(toggle, nav);
    } else if (toggle.parentElement !== container) {
      container.insertBefore(toggle, nav);
    }

    // Un seul contrôle de menu doit exister dans cet en-tête, même si une ancienne version en a injecté plusieurs.
    header.querySelectorAll("button").forEach(candidate => {
      const label = (candidate.getAttribute("aria-label") || "").toLowerCase();
      const text = (candidate.textContent || "").trim();
      const looksLikeMenu = candidate.matches(".addiba-global-toggle,.menu-toggle,.market-menu-toggle,#menuToggle") ||
        /menu|navigation/.test(label) || /^(☰|≡|☷|\u2630)$/.test(text);
      if (looksLikeMenu && candidate !== toggle) candidate.remove();
    });

    toggle.classList.add("addiba-global-toggle");
    toggle.type = "button";
    toggle.innerHTML = '<span></span><span></span><span></span>';
    toggle.setAttribute("aria-controls", nav.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");

    const close = (restoreFocus = false) => {
      nav.classList.remove("is-open", "open");
      nav.setAttribute("aria-hidden", "true");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Ouvrir le menu");
      if (window.innerWidth <= 1100) {
        nav.style.setProperty("display", "none", "important");
      } else {
        nav.style.removeProperty("display");
      }
      if (restoreFocus) toggle.focus();
    };

    if (!toggle.dataset.addibaBound) {
      toggle.dataset.addibaBound = "1";

      toggle.addEventListener("click", event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        const opening = toggle.getAttribute("aria-expanded") !== "true";
        if (opening) {
          nav.classList.add("is-open", "open");
          nav.style.setProperty("display", "flex", "important");
          nav.style.setProperty("visibility", "visible", "important");
          nav.style.setProperty("opacity", "1", "important");
          nav.style.setProperty("pointer-events", "auto", "important");
          toggle.setAttribute("aria-expanded", "true");
          nav.setAttribute("aria-hidden", "false");
          toggle.setAttribute("aria-label", "Fermer le menu");
        } else {
          close();
        }
      }, true);

      nav.addEventListener("click", event => {
        if (event.target.closest("a")) close();
      });

      document.addEventListener("keydown", event => {
        if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") close(true);
      });

      document.addEventListener("click", event => {
        if (toggle.getAttribute("aria-expanded") === "true" &&
            !toggle.contains(event.target) && !nav.contains(event.target)) close();
      });

      window.addEventListener("resize", () => {
        if (window.matchMedia("(min-width: 1101px)").matches) close();
        else if (toggle.getAttribute("aria-expanded") === "true") {
          nav.style.setProperty("display", "flex", "important");
        }
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }
})();