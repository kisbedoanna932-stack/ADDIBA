(() => {
  "use strict";

  // Navigation d'origine de l'accueil ADDIBA : conserver les dix liens et leurs destinations.
  const GLOBAL = [
    ["Accueil", "index.html"], ["À propos", "a-propos.html"],
    ["Nos marques", "index.html#marques"],
    ["Tous les domaines", "domaines.html"],
    ["ADDIBA FINANCE", "finance/index.html"],
    ["Assistant IA", "assistant-ia.html"],
    ["Notre mission", "mission.html"], ["Projets", "projets.html"],
    ["Espace fondateur", "espace-fondateur.html"], ["Espace entreprise", "connexion.html"], ["♙ Profil", "profil.html"],
    ["Contact", "contact.html"], ["Inscrire mon entreprise", "inscription.html"]
  ];

  const BRAND = {
    ZAAMARKET: [
      ["Accueil", "zaamarket.html"], ["À propos", "zaamarket-apropos.html"],
      ["Notre approche", "zaamarket-approche.html"], ["Catégories", "zaamarket-categories.html"],
      ["Services", "zaamarket-services.html"], ["Vendeurs", "zaamarket-vendeurs.html"],
      ["Mon panier", "zaamarket-panier.html"], ["Groupe ADDIBA", "index.html"]
    ],
    ALTEVA: [
      ["Accueil", "alteva.html"], ["À propos", "alteva-apropos.html"],
      ["Domaines", "alteva-domaines.html"], ["Vision & engagement", "alteva-vision.html"],
      ["Faire une demande", "alteva-demande.html"], ["Studio ALTEVA", "alteva-outils.html"],
      ["Studio Web", "alteva-studio-web.html"], ["Atelier mobile", "alteva-atelier-mobile.html"],
      ["Laboratoire IA", "alteva-laboratoire-ia.html"], ["Cybersécurité", "alteva-audit-cybersecurite.html"],
      ["Atelier processus", "alteva-atelier-processus.html"], ["Carnet de recherche", "alteva-carnet-recherche.html"],
      ["Espace client", "alteva-espace-client.html"], ["Groupe ADDIBA", "index.html"]
    ],
    TURINEX: [
      ["Accueil", "turinex.html"], ["À propos", "turinex-apropos.html"],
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
      "addiba-navigation.css": "20261219-transfer-full-header-work-2",
      "addiba-mobile.css": "20261201-install-size-fix-4",
      "addiba-brand-polish.css": "20261202-home-menu-fit-2",
      "zaamarket-addiba-theme.css": "20261201-nav-1"
    };
    const versionedHref = "./src/pwa/" + path + (versions[path] ? "?v=" + versions[path] : "");
    const existing = [...document.querySelectorAll('link[rel="stylesheet"]')]
      .find(link => link.getAttribute("href")?.includes(path));
    if (existing) {
      if (versions[path] && !existing.getAttribute("href")?.includes("v=" + versions[path])) {
        existing.setAttribute("href", versionedHref);
      }
      // La feuille de finition est replacée en dernier pour que le survol demandé
      // prime sur les anciens styles propres à chaque marque.
      if (path === "addiba-brand-polish.css" || path === "addiba-navigation.css") document.head.append(existing);
      return;
    }
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = versionedHref;
    document.head.append(link);
  }

  function init() {
    // Les espaces privés gardent leurs menus et leurs contrôles propres.
    if (PRIVATE.has(page)) return;

    document.body.classList.toggle("addiba-brand-group", brand === null);
    document.body.classList.toggle("addiba-brand-zaamarket", brand === "ZAAMARKET");
    // Conserver la classe attendue par le bouton flottant et les styles propres à ZAAMARKET.
    document.body.classList.toggle("zaamarket-page", brand === "ZAAMARKET");
    document.body.classList.toggle("addiba-brand-alteva", brand === "ALTEVA");
    document.body.classList.toggle("addiba-brand-turinex", brand === "TURINEX");
    // Charger les mêmes couches de présentation et d'adaptation mobile que les autres marques.
    // Le CSS commun conserve explicitement Installer ADDIBA fixé en bas à droite.
    loadStyle("addiba-navigation.css");
    loadStyle("addiba-mobile.css");
    loadStyle("addiba-brand-polish.css");
    // La feuille de navigation doit être la dernière afin de neutraliser les anciens styles de l’accueil.
    loadStyle("addiba-navigation.css");

    const header = document.querySelector("body > header, body > .site-header");
    if (!header) return;

    header.classList.add("addiba-global-header");
    let container = header.querySelector(":scope > .wrap.nav, :scope > .nav, :scope > .container, :scope > .header-inner, :scope > .bar, :scope > .addiba-header-inner");
    if (!container) {
      container = document.createElement("div");
      container.className = "addiba-header-inner";
      while (header.firstChild) container.append(header.firstChild);
      header.append(container);
    } else {
      container.classList.add("addiba-header-inner");
    }

    let logo = container.querySelector(":scope > .logo, :scope > .addiba-global-logo, :scope > a[aria-label*='accueil']");
    if (!logo) {
      logo = document.createElement("a");
      logo.className = "logo";
      logo.href = brand === "ZAAMARKET" ? "zaamarket.html"
        : brand === "ALTEVA" ? "alteva.html"
        : brand === "TURINEX" ? "turinex.html" : "index.html";
      logo.innerHTML = brand === "ZAAMARKET" ? 'ZAA<span>MARKET</span>'
        : brand === "ALTEVA" ? 'ALT<span>EVA</span>'
        : brand === "TURINEX" ? 'TURIN<span>EX</span>' : 'ADDI<span>BA</span>';
      container.insertBefore(logo, container.firstChild);
    }

    // Sur toutes les pages ZAAMARKET, imposer le logo de la marque,
    // même si un ancien en-tête contient encore le logo générique ADDIBA.
    if (brand === "ZAAMARKET") {
      logo.href = "./zaamarket.html";
      logo.innerHTML = 'ZAA<span>MARKET</span>';
      logo.setAttribute("aria-label", "ZAAMARKET, accueil");
    }

    let nav = container.querySelector(":scope > nav, nav.addiba-global-nav, .main-nav, #mainNav");
    if (!nav) {
      nav = document.createElement("nav");
      container.append(nav);
    }

    // Toutes les pages publiques partagent une navigation cohérente et des liens vérifiés.
    const links = brand ? BRAND[brand] : GLOBAL;
    // Sur l'accueil ADDIBA, conserver exactement les liens déjà présents dans index.html.
    // Les pages de marque continuent d'utiliser leur navigation dédiée.
    if (brand !== null || nav.querySelectorAll("a[href]").length === 0) {
      nav.replaceChildren(...links.map(([label, href]) => {
        const link = document.createElement("a");
        link.href = href;
        if (href.startsWith("https://")) {
          link.target = "_blank";
          link.rel = "noopener noreferrer";
        }
        link.textContent = label;
        if (label === "ADDIBA FINANCE") link.classList.add("nav-platform-finance");
        return link;
      }));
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
    nav.setAttribute("aria-hidden", String(window.innerWidth <= 1100));
    if (!nav.id) nav.id = "addiba-global-menu";

    let toggle = container.querySelector(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle")
      || header.querySelector(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle");
    if (!toggle) {
      toggle = document.createElement("button");
      container.insertBefore(toggle, nav);
    } else if (toggle.parentElement !== container) {
      container.insertBefore(toggle, nav);
    }

    // Un seul contrôle de menu doit exister dans cet en-tête.
    header.querySelectorAll(".addiba-global-toggle, .menu-toggle, .market-menu-toggle, #menuToggle").forEach(candidate => {
      if (candidate !== toggle) candidate.remove();
    });

    toggle.classList.add("addiba-global-toggle");
    toggle.type = "button";
    toggle.innerHTML = '<span></span><span></span><span></span>';
    toggle.setAttribute("aria-controls", nav.id);
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");

    // Centre de notifications de l’accueil : bouton et panneau accessibles.
    let notification = header.querySelector(".addiba-notification-wrap");
    if (notification && notification.parentElement !== container) container.insertBefore(notification, toggle);
    if (notification) {
      let bellButton = notification.querySelector(".addiba-notification-button");
      let panel = notification.querySelector(".addiba-notification-panel");
      if (!bellButton || !panel) throw new Error("Éléments du centre de notifications manquants.");
      panel.hidden = true;
      panel.innerHTML = '<div class="addiba-notification-heading">Notifications</div><p class="addiba-notification-empty">Consultez vos alertes et les mises à jour de votre espace ADDIBA.</p><a class="addiba-notification-all" href="./notifications.html">Ouvrir le centre de notifications</a>';
      panel.style.cssText = "position:fixed;display:none;top:76px;right:12px;z-index:2147483647;width:min(320px,calc(100vw - 32px));min-height:64px;padding:16px 18px;box-sizing:border-box;border:1px solid #dfe6ef;border-radius:12px;background:#fff;color:#17233b;box-shadow:0 14px 36px rgba(0,0,0,.22);font:500 14px/1.5 Inter,Arial,sans-serif;text-align:left;pointer-events:auto";
      if (panel.parentElement !== document.body) document.body.append(panel);
      const closeNotifications = () => {
        panel.hidden = true;
        panel.style.setProperty("display", "none", "important");
        panel.style.setProperty("visibility", "hidden", "important");
        panel.style.setProperty("opacity", "0", "important");
        bellButton.setAttribute("aria-expanded", "false");
      };
      const openNotifications = () => {
        panel.hidden = false;
        panel.style.setProperty("display", "block", "important");
        panel.style.setProperty("visibility", "visible", "important");
        panel.style.setProperty("opacity", "1", "important");
        panel.style.setProperty("pointer-events", "auto", "important");
        panel.style.setProperty("z-index", "2147483647", "important");
        bellButton.setAttribute("aria-expanded", "true");
      };
      bellButton.setAttribute("aria-label", "Ouvrir le centre de notifications");
      bellButton.setAttribute("title", "Ouvrir le centre de notifications");
      bellButton.addEventListener("click", event => {
        event.preventDefault();
        event.stopImmediatePropagation();
        closeNotifications();
        window.location.assign(new URL("./notifications.html", location.href).href);
      }, true);
      document.addEventListener("click", event => {
        const target = event.target instanceof Element ? event.target : null;
        if (target && (bellButton.contains(target) || panel.contains(target))) return;
        closeNotifications();
      }, true);
      document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeNotifications();
      });
      notification.style.setProperty("position", "relative", "important");
      notification.style.setProperty("z-index", "1002", "important");
      bellButton.style.setProperty("position", "relative", "important");
      bellButton.style.setProperty("z-index", "1002", "important");
    }


    // Accueil mobile : conserver le pictogramme et le mot ADDIBA côte à côte,
    // puis aligner le bouton du menu sur la même ligne.
    if (brand === null && document.body.classList.contains("addiba-home-page")) {
      const mark = logo.querySelector(":scope > svg");
      const word = logo.querySelector(":scope > span");
      container.style.setProperty("display", "grid", "important");
      container.style.setProperty("grid-template-columns", "minmax(max-content, 1fr) 44px 44px", "important");
      container.style.setProperty("grid-template-rows", "52px auto", "important");
      container.style.setProperty("align-items", "center", "important");
      container.style.setProperty("column-gap", "18px", "important");

      logo.style.setProperty("display", "flex", "important");
      logo.style.setProperty("flex-direction", "row", "important");
      logo.style.setProperty("flex-wrap", "nowrap", "important");
      logo.style.setProperty("align-items", "center", "important");
      logo.style.setProperty("justify-content", "flex-start", "important");
      logo.style.setProperty("gap", "8px", "important");
      logo.style.setProperty("grid-column", "1", "important");
      logo.style.setProperty("grid-row", "1", "important");
      logo.style.setProperty("width", "max-content", "important");
      logo.style.setProperty("min-width", "max-content", "important");
      logo.style.setProperty("max-width", "none", "important");
      logo.style.setProperty("flex-shrink", "0", "important");
      logo.style.setProperty("font-size", "20px", "important");
      logo.style.setProperty("line-height", "1", "important");
      logo.style.setProperty("white-space", "nowrap", "important");
      logo.style.setProperty("overflow", "visible", "important");

      if (mark) {
        mark.style.setProperty("display", "block", "important");
        mark.style.setProperty("flex", "0 0 40px", "important");
        mark.style.setProperty("width", "40px", "important");
        mark.style.setProperty("height", "40px", "important");
        mark.style.setProperty("margin", "0", "important");
        mark.style.setProperty("align-self", "center", "important");
      }
      if (word) {
        word.textContent = "ADDIBA";
        word.style.setProperty("display", "inline-block", "important");
        word.style.setProperty("width", "auto", "important");
        word.style.setProperty("white-space", "nowrap", "important");
        word.style.setProperty("line-height", "1", "important");
        word.style.setProperty("align-self", "center", "important");
        word.style.setProperty("position", "relative", "important");
        word.style.setProperty("top", "4px", "important");
        word.style.setProperty("margin", "0", "important");
      }
      if (notification) {
        notification.style.setProperty("grid-column", "2", "important");
        notification.style.setProperty("grid-row", "1", "important");
        notification.style.setProperty("width", "44px", "important");
        notification.style.setProperty("height", "44px", "important");
        notification.style.setProperty("align-self", "center", "important");
        notification.style.setProperty("justify-self", "center", "important");
        notification.style.setProperty("margin", "0", "important");
      }
      toggle.style.setProperty("grid-column", notification ? "3" : "2", "important");
      toggle.style.setProperty("grid-row", "1", "important");
      toggle.style.setProperty("align-self", "center", "important");
      toggle.style.setProperty("justify-self", "center", "important");
      toggle.style.setProperty("width", "44px", "important");
      toggle.style.setProperty("min-width", "44px", "important");
      toggle.style.setProperty("height", "44px", "important");
      toggle.style.setProperty("min-height", "44px", "important");
      toggle.style.setProperty("margin", "0", "important");
      toggle.style.setProperty("transform", "none", "important");
      nav.style.setProperty("grid-column", "1 / -1", "important");
      nav.style.setProperty("grid-row", "2", "important");
    }


    const close = (restoreFocus = false) => {
      nav.classList.remove("is-open", "open");
      header.classList.remove("menu-open");
      document.body.classList.remove("addiba-menu-open");
      nav.setAttribute("aria-hidden", String(window.innerWidth <= 1100));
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
          header.classList.add("menu-open");
          document.body.classList.add("addiba-menu-open");
          nav.style.setProperty("display", "flex", "important");
          nav.style.setProperty("visibility", "visible", "important");
          nav.style.setProperty("opacity", "1", "important");
          nav.style.setProperty("pointer-events", "auto", "important");
          if (brand === null) {
            nav.style.setProperty("max-height", "calc(100dvh - 105px)", "important");
            nav.style.setProperty("overflow-y", "auto", "important");
            nav.style.setProperty("overscroll-behavior", "contain", "important");
            nav.style.setProperty("-webkit-overflow-scrolling", "touch", "important");
          }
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