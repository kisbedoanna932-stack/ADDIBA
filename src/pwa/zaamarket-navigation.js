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

  function applyBrandStyles() {
    const id = "zaamarket-unified-header-style";
    document.getElementById(id)?.remove();
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      body.zaamarket-page > header.zaamarket-site-header {
        position:sticky!important;top:0!important;z-index:12000!important;
        display:block!important;width:100%!important;min-height:0!important;
        margin:0!important;padding:10px 0!important;overflow:visible!important;
        background:#101f3c!important;color:#ffffff!important;
        border:0!important;border-bottom:1px solid rgba(32,189,131,.4)!important;
        box-shadow:0 8px 24px rgba(0,0,0,.22)!important;
      }
      body.zaamarket-page > header.zaamarket-site-header .zaamarket-header-inner {
        width:min(1200px,92%)!important;min-height:58px!important;margin:0 auto!important;padding:0!important;
        display:flex!important;align-items:center!important;justify-content:space-between!important;
        gap:16px!important;flex-wrap:nowrap!important;
      }
      body.zaamarket-page > header.zaamarket-site-header .logo {
        display:inline-flex!important;align-items:center!important;flex:0 0 auto!important;
        margin:0!important;padding:0!important;background:transparent!important;color:#fff!important;
        font:900 clamp(23px,2.5vw,30px)/1.1 Inter,system-ui,sans-serif!important;
        letter-spacing:.04em!important;white-space:nowrap!important;text-decoration:none!important;
      }
      body.zaamarket-page > header.zaamarket-site-header .logo span {color:#20bd83!important}
      body.zaamarket-page > header.zaamarket-site-header .market-menu-toggle {
        display:none!important;flex:0 0 46px!important;width:46px!important;height:46px!important;
        min-width:46px!important;min-height:46px!important;margin:0 0 0 auto!important;padding:10px!important;
        align-items:center!important;justify-content:center!important;flex-direction:column!important;gap:5px!important;
        border:1px solid #20bd83!important;border-radius:10px!important;background:#101f3c!important;
        color:#ffffff!important;cursor:pointer!important;
      }
      body.zaamarket-page > header.zaamarket-site-header .market-menu-toggle span {
        display:block!important;width:21px!important;height:2px!important;flex:0 0 2px!important;
        margin:0!important;padding:0!important;border:0!important;border-radius:2px!important;background:#ffffff!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav {
        display:flex!important;flex:1 1 auto!important;align-items:center!important;justify-content:flex-end!important;
        gap:clamp(4px,1vw,13px)!important;margin:0!important;padding:0!important;background:transparent!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a {
        display:inline-flex!important;min-height:40px!important;align-items:center!important;justify-content:center!important;
        padding:8px 9px!important;border-radius:8px!important;background:transparent!important;color:#f5f5f5!important;
        font:700 13px/1.4 Inter,system-ui,sans-serif!important;text-decoration:none!important;white-space:nowrap!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a:hover,
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a:focus-visible,
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a[aria-current=page] {
        background:rgba(255,255,255,.08)!important;color:#ffffff!important;
      }
      @media(max-width:1050px) {
        body.zaamarket-page > header.zaamarket-site-header {padding:10px 0!important}
        body.zaamarket-page > header.zaamarket-site-header .zaamarket-header-inner {
          width:90%!important;min-height:54px!important;flex-wrap:wrap!important;gap:0 12px!important;
        }
        body.zaamarket-page > header.zaamarket-site-header .market-menu-toggle {display:flex!important}
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav {display:none!important}
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open {
          position:fixed!important;inset:0!important;z-index:12001!important;
          display:flex!important;flex:0 0 100%!important;flex-direction:column!important;
          align-items:stretch!important;justify-content:flex-start!important;gap:5px!important;
          width:100vw!important;height:100vh!important;height:100dvh!important;max-height:100dvh!important;
          margin:0!important;padding:92px 5vw 28px!important;overflow-y:auto!important;
          background:#101f3c!important;border:0!important;box-shadow:none!important;
        }
        body.zaamarket-page > header.zaamarket-site-header.menu-open {
          position:fixed!important;inset:0!important;z-index:12000!important;
          width:100vw!important;height:100vh!important;height:100dvh!important;max-height:100dvh!important;
          margin:0!important;padding:14px 0 24px!important;overflow:hidden!important;background:#101f3c!important;
        }
        body.zaamarket-page > header.zaamarket-site-header.menu-open .zaamarket-header-inner {
          position:relative!important;width:90%!important;min-height:54px!important;margin:0 auto!important;padding:0!important;
          display:flex!important;align-items:center!important;justify-content:space-between!important;
        }
        body.zaamarket-page > header.zaamarket-site-header.menu-open .market-menu-toggle {
          display:flex!important;position:relative!important;z-index:12003!important;
          border-color:rgba(255,255,255,.32)!important;background:rgba(255,255,255,.08)!important;
        }
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a {
          display:flex!important;width:100%!important;min-height:50px!important;align-items:center!important;
          justify-content:flex-start!important;padding:11px 14px!important;border-radius:9px!important;
          background:transparent!important;color:#fff!important;font:750 17px/1.4 Inter,system-ui,sans-serif!important;
          white-space:normal!important;
        }
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a:hover,
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a:focus-visible,
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a[aria-current=page] {
          background:rgba(255,255,255,.08)!important;color:#ffffff!important;
        }
      }
      @media(min-width:1051px) {
        body.zaamarket-page > header.zaamarket-site-header .market-menu-toggle {display:none!important}
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav {display:flex!important}
      }
    `;
    style.textContent += `
      /* Le menu reste dans le flux sous le logo : il ne recouvre plus l'en-tête. */
      @media(max-width:1050px){
        body.zaamarket-page > header.zaamarket-site-header.menu-open nav.main-nav.is-open{
          position:static!important;inset:auto!important;z-index:auto!important;
          display:flex!important;flex:0 0 100%!important;flex-direction:column!important;
          align-items:stretch!important;justify-content:flex-start!important;
          width:100%!important;height:calc(100dvh - 100px)!important;
          max-height:calc(100dvh - 100px)!important;
          margin:14px 0 0!important;padding:18px 0 28px!important;
          overflow-y:auto!important;background:transparent!important;
          border-top:1px solid rgba(255,255,255,.16)!important;
        }
      }
    `;
    style.textContent += `
      /* Valeurs finales harmonisées avec ADDIBA ; l'identité noire/orange reste intacte. */
      body.zaamarket-page > header.zaamarket-site-header .zaamarket-header-inner {
        width:min(1160px,90%)!important; min-height:76px!important; gap:20px!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav {
        gap:clamp(8px,1.2vw,18px)!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a {
        min-height:44px!important; padding:10px 9px!important; font-size:12px!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a[aria-current="page"] {
        color:#fff!important; background:transparent!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a:hover,
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a:focus-visible,
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a:hover,
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a:focus-visible {
        color:#fff!important;
      }
      body.zaamarket-page > header.zaamarket-site-header .market-menu-toggle {
        width:44px!important; min-width:44px!important; height:44px!important;
        min-height:44px!important; flex-basis:44px!important;
      }
      @media(max-width:1050px){
        body.zaamarket-page > header.zaamarket-site-header .zaamarket-header-inner {
          min-height:68px!important; gap:0 12px!important;
        }
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a {
          min-height:48px!important; padding:11px 14px!important; font-size:16px!important;
        }
        body.zaamarket-page > header.zaamarket-site-header nav.main-nav.is-open a[aria-current="page"] {
          color:#fff!important; background:transparent!important;
        }
      }
    `;

    style.textContent += `
      /* Palette ADDIBA appliquée après les anciennes règles ZAAMARKET. */
      body.zaamarket-page > header.zaamarket-site-header,
      body.zaamarket-page > header.zaamarket-site-header.menu-open{
        background:#101f3c!important;
        border-bottom:1px solid rgba(32,189,131,.28)!important;
        box-shadow:0 8px 24px rgba(7,20,42,.14)!important;
      }
      body.zaamarket-page > header.zaamarket-site-header .market-menu-toggle{
        border:1px solid #20bd83!important;
        background:#20bd83!important;
        color:#101f3c!important;
      }
      body.zaamarket-page > header.zaamarket-site-header .market-menu-toggle span{
        background:#101f3c!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a[aria-current="page"]{
        color:#20bd83!important;
        -webkit-text-fill-color:#20bd83!important;
        background:rgba(32,189,131,.12)!important;
      }
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a:hover,
      body.zaamarket-page > header.zaamarket-site-header nav.main-nav a:focus-visible{
        color:#20bd83!important;
        -webkit-text-fill-color:#20bd83!important;
        background:rgba(32,189,131,.10)!important;
      }
      @media(max-width:1050px){
        body.zaamarket-page > header.zaamarket-site-header.menu-open nav.main-nav a{
          color:#fff!important;-webkit-text-fill-color:#fff!important;
        }
        body.zaamarket-page > header.zaamarket-site-header.menu-open nav.main-nav a[aria-current="page"]{
          color:#20bd83!important;-webkit-text-fill-color:#20bd83!important;
          background:rgba(32,189,131,.12)!important;
        }
      }
    `;
    document.head.append(style);
  }

  function init() {
    const header = document.querySelector("body.zaamarket-page > header");
    if (!header) return;
    header.classList.add("site-header", "zaamarket-site-header");
    applyBrandStyles();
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
      applyMenuLayout(false);
    };
    const setImportant = (node, property, value) => node.style.setProperty(property, value, "important");
    const applyMenuLayout = (open) => {
      header.classList.toggle("menu-open", open);
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      document.body.style.overflow = open ? "hidden" : "";

      if (open) {
        // L'en-tête conserve exactement sa barre supérieure ; seul le panneau de liens s'ouvre dessous.
        setImportant(header, "position", "fixed");
        setImportant(header, "inset", "0");
        setImportant(header, "z-index", "12000");
        setImportant(header, "display", "block");
        setImportant(header, "width", "100vw");
        setImportant(header, "height", "100dvh");
        setImportant(header, "max-height", "100dvh");
        setImportant(header, "margin", "0");
        setImportant(header, "padding", "10px 0 20px");
        setImportant(header, "overflow", "hidden");
        setImportant(header, "background", "#101f3c");
        setImportant(inner, "display", "flex");
        setImportant(inner, "flex-direction", "row");
        setImportant(inner, "flex-wrap", "wrap");
        setImportant(inner, "align-items", "center");
        setImportant(inner, "align-content", "flex-start");
        setImportant(inner, "justify-content", "space-between");
        setImportant(inner, "gap", "0 12px");
        setImportant(inner, "width", "min(1160px,90%)");
        setImportant(inner, "height", "100%");
        setImportant(inner, "min-height", "76px");
        setImportant(inner, "min-height", "0");
        setImportant(inner, "margin", "0 auto");
        setImportant(logo, "display", "inline-flex");
        setImportant(logo, "flex", "0 1 auto");
        setImportant(logo, "visibility", "visible");
        setImportant(logo, "opacity", "1");
        setImportant(logo, "color", "#ffffff");
        setImportant(toggle, "display", "flex");
        setImportant(toggle, "flex", "0 0 44px");
        setImportant(toggle, "width", "44px");
        setImportant(toggle, "height", "44px");
        setImportant(toggle, "margin", "0 0 0 auto");
        setImportant(toggle, "position", "relative");
        setImportant(toggle, "z-index", "12003");
        setImportant(toggle, "background", "#20bd83");
        setImportant(toggle, "border", "1px solid #20bd83");
        setImportant(toggle, "color", "#101f3c");
        setImportant(nav, "position", "static");
        setImportant(nav, "inset", "auto");
        setImportant(nav, "display", "flex");
        setImportant(nav, "flex", "0 0 calc(100% - 90px)");
        setImportant(nav, "flex-direction", "column");
        setImportant(nav, "align-items", "stretch");
        setImportant(nav, "justify-content", "flex-start");
        setImportant(nav, "width", "100%");
        setImportant(nav, "height", "calc(100% - 90px)");
        setImportant(nav, "max-height", "calc(100% - 90px)");
        setImportant(nav, "min-height", "0");
        setImportant(nav, "margin", "14px 0 0");
        setImportant(nav, "padding", "18px 0 28px");
        setImportant(nav, "overflow-y", "auto");
        setImportant(nav, "background", "transparent");
        setImportant(nav, "border-top", "1px solid rgba(255,255,255,.16)");
        setImportant(nav, "z-index", "auto");
      } else {
        for (const node of [header, inner, logo, toggle, nav]) node.removeAttribute("style");
      }
    };
    toggle.addEventListener("click", () => {
      applyMenuLayout(toggle.getAttribute("aria-expanded") !== "true");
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