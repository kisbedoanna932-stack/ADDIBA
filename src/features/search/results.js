import { supabase } from "../../lib/supabase-client.js";
const params=new URLSearchParams(location.search),initial=(params.get("q")||"").trim();
const form=document.querySelector("#search-form"),input=document.querySelector("#search-query"),status=document.querySelector("#search-status"),localNode=document.querySelector("#addiba-results"),webNode=document.querySelector("#web-results"),errorNode=document.querySelector("#search-error");
const edge="https://qbbmjdaagsaffvowpbek.supabase.co/functions/v1/addiba-web-search";
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
let activeTab="all";
function card(item){return '<article class="addiba-search-result"><span class="addiba-search-result-type">'+esc(item.kind)+'</span><h2><a href="'+esc(item.url)+'"'+(item.external?' target="_blank" rel="noopener noreferrer"':'')+'>'+esc(item.title)+'</a></h2><p>'+esc(item.description||"")+'</p>'+(item.external?'<span class="addiba-search-result-url">'+esc(item.domain||item.url)+'</span>':'')+'</article>';}
function applyTab(){const showLocal=activeTab!=="web",showWeb=activeTab!=="addiba";localNode.hidden=!showLocal;webNode.hidden=!showWeb;document.querySelectorAll("[data-tab]").forEach(b=>b.setAttribute("aria-selected",String(b.dataset.tab===activeTab)));}
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>{activeTab=b.dataset.tab;applyTab();}));
async function run(q){
 q=q.trim();if(!q)return;input.value=q;params.set("q",q);history.replaceState(null,"","?q="+encodeURIComponent(q));status.textContent='Recherche de « '+q+' »…';errorNode.replaceChildren();localNode.innerHTML="";webNode.innerHTML="";applyTab();
 const [d,m,p]=await Promise.all([
  supabase.from("domaines_projets").select("id,nom,description").eq("actif",true).limit(80),
  supabase.from("marques").select("id,nom,slug,description,site_url").limit(80),
  supabase.from("projets").select("id,nom,description").eq("public_visible",true).limit(80)
 ]);
 const term=q.toLocaleLowerCase("fr");
 const local=[];
 for(const x of d.data||[])if((x.nom+" "+(x.description||"")).toLocaleLowerCase("fr").includes(term))local.push({kind:"Service ADDIBA",title:x.nom,description:x.description,url:"./domaines.html"});
 for(const x of m.data||[])if((x.nom+" "+(x.description||"")).toLocaleLowerCase("fr").includes(term))local.push({kind:"Marque ADDIBA",title:x.nom,description:x.description,url:x.site_url&&/^https?:\/\//i.test(x.site_url)?x.site_url:"./"+(x.slug||"marques")+".html"});
 for(const x of p.data||[])if((x.nom+" "+(x.description||"")).toLocaleLowerCase("fr").includes(term))local.push({kind:"Projet ADDIBA",title:x.nom,description:x.description,url:"./projets.html"});
 localNode.innerHTML=local.length?local.map(card).join(""):'<div class="addiba-search-empty">Aucun résultat ADDIBA pour cette recherche.</div>';
 try{
  const response=await fetch(edge+"?q="+encodeURIComponent(q),{headers:{"Accept":"application/json"},signal:AbortSignal.timeout(12000)});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"Le moteur Web est momentanément indisponible.");
  const web=(data.results||[]).map(x=>({kind:"Résultat Web",title:x.title,description:x.description,url:x.url,external:true,domain:(()=>{try{return new URL(x.url).hostname}catch{return x.url}})()}));
  webNode.innerHTML=web.length?web.map(card).join(""):'<div class="addiba-search-empty">Aucun résultat Web reçu pour le moment.</div>';
  status.textContent=local.length+" résultat(s) ADDIBA · "+web.length+" résultat(s) Web";
 }catch(e){webNode.innerHTML='<div class="addiba-search-empty">La recherche Web n’a pas pu aboutir. Les résultats ADDIBA restent disponibles.</div>';errorNode.innerHTML='<p class="addiba-search-error">'+esc(e.message)+'</p>';status.textContent=local.length+" résultat(s) ADDIBA · Recherche Web indisponible";}
}
form.addEventListener("submit",event=>{event.preventDefault();run(input.value);});
applyTab();if(initial)run(initial);else{status.textContent="Saisissez un terme pour commencer votre recherche.";localNode.innerHTML='<div class="addiba-search-empty">Vos résultats apparaîtront ici.</div>';webNode.innerHTML="";}
