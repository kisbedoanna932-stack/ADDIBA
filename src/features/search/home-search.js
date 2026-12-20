import { supabase } from "../../lib/supabase-client.js";
const form = document.querySelector(".addiba-dashboard-search");
const input = form?.querySelector('input[name="q"]');
if (form && input) {
  form.action = "./recherche.html";
  form.method = "get";
  form.setAttribute("role", "search");
  const panel = document.createElement("div");
  panel.className = "addiba-search-suggestions";
  panel.id = "addiba-search-suggestions";
  panel.setAttribute("role", "listbox");
  panel.setAttribute("aria-label", "Suggestions de recherche");
  form.insertAdjacentElement("afterend", panel);
  form.style.position = "relative";
  input.setAttribute("autocomplete", "off");
  input.setAttribute("aria-controls", panel.id);
  input.setAttribute("aria-expanded", "false");
  let timer = 0, activeIndex = -1, currentItems = [];
  const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const edge = "https://qbbmjdaagsaffvowpbek.supabase.co/functions/v1/addiba-web-search";
  const close = () => { panel.classList.remove("is-open"); panel.replaceChildren(); input.setAttribute("aria-expanded","false"); activeIndex=-1; };
  const submit = value => { input.value = value; form.requestSubmit(); };
  function render(items) {
    currentItems = items.slice(0,8); activeIndex=-1;
    if (!currentItems.length) return close();
    panel.style.top = (form.offsetTop + form.offsetHeight + 7) + "px";\n    panel.style.left = form.offsetLeft + "px";\n    panel.style.width = form.offsetWidth + "px";\n    panel.innerHTML = currentItems.map((item,i) => '<button class="addiba-search-suggestion" type="button" role="option" aria-selected="false" data-index="'+i+'"><span class="addiba-search-suggestion-icon">'+(item.kind==="Marque"?"M":item.kind==="Service"?"S":item.kind==="Projet"?"P":"⌕")+'</span><span class="addiba-search-suggestion-copy"><strong>'+escapeHtml(item.title)+'</strong><small>'+escapeHtml(item.kind)+'</small></span><span class="addiba-search-suggestion-arrow">↗</span></button>').join("");
    panel.classList.add("is-open"); input.setAttribute("aria-expanded","true");
    panel.querySelectorAll("[data-index]").forEach(button => button.addEventListener("click",()=>submit(currentItems[Number(button.dataset.index)].title)));
  }
  async function localSuggestions(q) {
    const [d,m,p] = await Promise.all([
      supabase.from("domaines_projets").select("id,nom,description").eq("actif",true).limit(40),
      supabase.from("marques").select("id,nom,slug,description").limit(30),
      supabase.from("projets").select("id,nom,description").eq("public_visible",true).limit(30)
    ]);
    const term=q.toLocaleLowerCase("fr");
    const items=[];
    for(const x of d.data||[]) if((x.nom+" "+(x.description||"")).toLocaleLowerCase("fr").includes(term)) items.push({title:x.nom,kind:"Service"});
    for(const x of m.data||[]) if((x.nom+" "+(x.description||"")).toLocaleLowerCase("fr").includes(term)) items.push({title:x.nom,kind:"Marque"});
    for(const x of p.data||[]) if((x.nom+" "+(x.description||"")).toLocaleLowerCase("fr").includes(term)) items.push({title:x.nom,kind:"Projet"});
    return items.slice(0,5);
  }
  input.addEventListener("input",()=>{
    clearTimeout(timer); const q=input.value.trim();
    if(q.length<2){close();return;}
    timer=setTimeout(async()=>{
      try{
        const local=await localSuggestions(q);
        let remote=[];
        try{const response=await fetch(edge+"?mode=suggest&q="+encodeURIComponent(q),{headers:{"Accept":"application/json"},signal:AbortSignal.timeout(5000)});if(response.ok){const data=await response.json();remote=(data.suggestions||[]).map(title=>({title,kind:"Recherche Web"}));}}catch{}
        if(input.value.trim()===q) render([...local,...remote.filter(x=>!local.some(y=>y.title.toLowerCase()===x.title.toLowerCase()))]);
      }catch{close();}
    },320);
  });
  input.addEventListener("keydown",event=>{
    if(!panel.classList.contains("is-open")) return;
    if(event.key==="ArrowDown"||event.key==="ArrowUp"){event.preventDefault();activeIndex=(activeIndex+(event.key==="ArrowDown"?1:-1)+currentItems.length)%currentItems.length;panel.querySelectorAll("[data-index]").forEach((b,i)=>b.setAttribute("aria-selected",String(i===activeIndex)));}
    if(event.key==="Enter"&&activeIndex>=0){event.preventDefault();submit(currentItems[activeIndex].title);}
    if(event.key==="Escape")close();
  });
  document.addEventListener("click",event=>{if(!form.contains(event.target)&&!panel.contains(event.target))close();});
  form.addEventListener("submit",event=>{if(!input.value.trim()){event.preventDefault();input.focus();return;}});
}
