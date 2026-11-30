(() => {
  const GROUP_LINKS = [
    ["Accueil","index.html"],
    ["À propos","a-propos.html"],
    ["Vision et mission","mission.html"],
    ["Nos marques","nos-marques.html"],
    ["Projets","projets.html"],
    ["Tous les domaines","domaines.html"],
    ["Contact","contact.html"],
    ["Espace fondateur","connexion.html"],
    ["Espace entreprise","connexion.html"],
    ["Inscrire mon entreprise","inscription.html"]
  ];
  const path = location.pathname.split("/").pop() || "index.html";
  const brandPages = new Set(["zaamarket.html","alteva.html","turinex.html"]);
  const makeLinks = (items) => items.map(([label,href]) => {
    const active = path === href;
    return '<a href="' + href + '"' + (active ? ' aria-current="page" class="is-current"' : '') + '>' + label + '</a>';
  }).join("");
  const init = () => {
    let header = document.querySelector("body > header");
    if (!header && ["connexion.html","inscription.html"].includes(path)) {
      header = document.createElement("header");
      header.className = "addiba-global-header";
      header.innerHTML = '<a class="addiba-global-logo" href="index.html" aria-label="ADDIBA, accueil">ADDI<span>BA</span></a><nav aria-label="Navigation principale"></nav>';
      document.body.insertBefore(header, document.body.firstChild);
    }
    if (!header || path === "espace-fondateur.html") return;
    header.classList.add("addiba-global-header");
    let nav = header.querySelector(":scope > nav, .main-nav");
    if (!nav) {
      nav = document.createElement("nav");
      nav.setAttribute("aria-label","Navigation principale");
      header.appendChild(nav);
    }
    if (brandPages.has(path)) {
      const existing = Array.from(nav.querySelectorAll("a")).map(a => a.getAttribute("href"));
      const extras = [["Groupe ADDIBA","index.html"],["Nos projets","projets.html"],["Contact ADDIBA","contact.html"]];
      extras.forEach(([label,href]) => {
        if (!existing.includes(href)) {
          const a=document.createElement("a");a.href=href;a.textContent=label;a.className="addiba-group-link";nav.appendChild(a);
        }
      });
    } else {
      nav.innerHTML = makeLinks(GROUP_LINKS);
      nav.setAttribute("aria-label","Navigation principale ADDIBA");
    }
    nav.classList.add("addiba-global-nav");
    let button = header.querySelector(".addiba-global-toggle");
    if (!button) {
      button = document.createElement("button");
      button.type="button";button.className="addiba-global-toggle";
      button.textContent="☰";button.setAttribute("aria-label","Ouvrir le menu");
      button.setAttribute("aria-expanded","false");button.setAttribute("aria-controls",nav.id || "addiba-global-menu");
      if (!nav.id) nav.id="addiba-global-menu";
      header.insertBefore(button,nav);
    }
    const close=()=>{nav.classList.remove("is-open");button.textContent="☰";button.setAttribute("aria-expanded","false");button.setAttribute("aria-label","Ouvrir le menu");};
    button.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");button.textContent=open?"×":"☰";button.setAttribute("aria-expanded",String(open));button.setAttribute("aria-label",open?"Fermer le menu":"Ouvrir le menu");});
    nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
    document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
  };
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();