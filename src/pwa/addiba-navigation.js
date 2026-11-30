(() => {
  const GROUP_LINKS = [
    ["Accueil","index.html"],["À propos","a-propos.html"],["Vision et mission","mission.html"],
    ["Nos marques","nos-marques.html"],["Projets","projets.html"],["Tous les domaines","domaines.html"],
    ["Contact","contact.html"],["Espace fondateur","connexion.html"],["Espace entreprise","connexion.html"],
    ["Inscrire mon entreprise","inscription.html"]
  ];
  const path=location.pathname.split("/").pop()||"index.html";
  const brandPages=new Set(["zaamarket.html","alteva.html","turinex.html"]);
  const link=(label,href,active=false)=>'<a href="'+href+'"'+(active?' aria-current="page" class="is-current"':'')+'>'+label+'</a>';
  function init(){
    let header=document.querySelector("body > header");
    if(!header&&["connexion.html","inscription.html"].includes(path)){
      header=document.createElement("header");header.className="addiba-global-header";
      header.innerHTML='<a class="addiba-global-logo" href="index.html" aria-label="ADDIBA, accueil">ADDI<span>BA</span></a><nav aria-label="Navigation principale"></nav>';
      document.body.insertBefore(header,document.body.firstChild);
    }
    if(!header||path==="espace-fondateur.html"||path==="dashboard.html"||path==="espace-entreprise.html")return;
    header.classList.add("addiba-global-header");
    let nav=header.querySelector(":scope > nav, .main-nav");
    if(!nav){nav=document.createElement("nav");header.appendChild(nav);}
    if(brandPages.has(path)){
      const existing=new Set(Array.from(nav.querySelectorAll("a"),a=>a.getAttribute("href")));
      [["Groupe ADDIBA","index.html"],["Nos projets","projets.html"],["Nos marques","nos-marques.html"],["Contact ADDIBA","contact.html"]].forEach(([label,href])=>{
        if(!existing.has(href)){const a=document.createElement("a");a.href=href;a.textContent=label;a.className="addiba-group-link";nav.appendChild(a);}
      });
    }else{
      nav.innerHTML=GROUP_LINKS.map(([label,href])=>link(label,href,path===href)).join("");
      nav.setAttribute("aria-label","Navigation principale ADDIBA");
    }
    nav.classList.add("addiba-global-nav");
    if(!nav.id)nav.id="addiba-global-menu";
    let button=header.querySelector(".addiba-global-toggle, .menu-toggle, #menuToggle");
    if(!button){button=document.createElement("button");button.type="button";header.insertBefore(button,nav);}
    button.classList.add("addiba-global-toggle");
    button.type="button";button.setAttribute("aria-controls",nav.id);
    button.setAttribute("aria-expanded","false");
    if(!button.getAttribute("aria-label"))button.setAttribute("aria-label","Ouvrir le menu");
    if(!button.textContent.trim()||button.textContent.trim()==="☰")button.textContent="☰";
    const close=()=>{nav.classList.remove("is-open");button.setAttribute("aria-expanded","false");button.setAttribute("aria-label","Ouvrir le menu");button.textContent="☰";};
    if(!button.dataset.addibaBound){button.dataset.addibaBound="true";button.addEventListener("click",()=>{const open=nav.classList.toggle("is-open");button.setAttribute("aria-expanded",String(open));button.setAttribute("aria-label",open?"Fermer le menu":"Ouvrir le menu");button.textContent=open?"×":"☰";});}
    nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",close));
    document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();