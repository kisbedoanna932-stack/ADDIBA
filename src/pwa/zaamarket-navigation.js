(() => {
 "use strict";
 const LINKS = [
  ["Accueil", "zaamarket.html"],
  ["À propos", "zaamarket-apropos.html"],
  ["Catégories", "zaamarket-categories.html"],
  ["Notre approche", "zaamarket-approche.html"],
  ["Services", "zaamarket-services.html"],
  ["Vendeurs", "zaamarket-vendeurs.html"],
  ["Mon panier", "zaamarket-panier.html"],
  ["Espace vendeur", "zaamarket-espace-vendeur.html"],
  ["Groupe ADDIBA", "index.html"]
 ];
 function init() {
  const page = decodeURIComponent(location.pathname.split("/").pop() || "zaamarket.html");
  if (!page.startsWith("zaamarket")) return;
  document.body.classList.add("zaamarket-page");
  const header = document.querySelector("body > header, body > .site-header");
  if (!header) return;
  header.classList.add("site-header", "zaamarket-site-header");
  header.setAttribute("aria-label", "En-tête ZAAMARKET");
  if (header.dataset.zaamarketShell === "ready") return;
  header.dataset.zaamarketShell = "ready";

  const inner = document.createElement("div");
  inner.className = "zaamarket-header-inner";
  const lockup = document.createElement("a");
  lockup.className = "zaamarket-brand-lockup";
  lockup.href = "./zaamarket.html";
  lockup.setAttribute("aria-label", "ADDIBA — ZAAMARKET, accueil");

  const symbol = document.createElement("img");
  symbol.className = "zaamarket-addiba-symbol";
  symbol.src = "./icons/addiba-192.svg";
  symbol.alt = "ADDIBA";
  const divider = document.createElement("span");
  divider.className = "zaamarket-brand-divider";
  divider.setAttribute("aria-hidden", "true");
  const wordmark = document.createElement("span");
  wordmark.className = "zaamarket-wordmark";
  wordmark.append(document.createTextNode("ZAA"));
  const market = document.createElement("span");
  market.textContent = "MARKET";
  wordmark.append(market);
  lockup.append(symbol, divider, wordmark);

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
  const internal = ["zaamarket-gestion.html", "zaamarket-commandes.html", "zaamarket-espace-vendeur.html"].includes(page);
  const pageLinks = internal
   ? [...LINKS, ["Catalogue", "zaamarket-gestion.html"], ["Commandes", "zaamarket-commandes.html"], ["Retour espace fondateur", "espace-fondateur.html"]]
   : LINKS;
  for (const [label, href] of pageLinks) {
   const link = document.createElement("a");
   link.href = "./" + href;
   link.textContent = label;
   if (href === page) link.setAttribute("aria-current", "page");
   nav.append(link);
  }

  inner.append(lockup, toggle, nav);
  header.replaceChildren(inner);
  const setOpen = open => {
   header.classList.toggle("menu-open", open);
   nav.classList.toggle("is-open", open);
   toggle.setAttribute("aria-expanded", String(open));
   toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
   document.body.style.overflow = open ? "hidden" : "";
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  nav.addEventListener("click", event => {
   if (event.target.closest("a")) setOpen(false);
  });
  document.addEventListener("keydown", event => {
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