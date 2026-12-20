import { supabase } from "../../lib/supabase-client.js";
const $=s=>document.querySelector(s);
const state=$("#projects-state"),grid=$("#projects-grid"),domainsNode=$("#domains-grid"),stagesNode=$("#roadmap-list");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>v?new Date(v+"T00:00:00").toLocaleDateString("fr-FR"):"";
const labels={idee:"Idée",en_preparation:"En préparation",en_cours:"En cours",termine:"Terminé",suspendu:"Suspendu",annule:"Annulé",a_faire:"À faire",terminee:"Terminée"};
const label=v=>labels[v]||String(v||"—").replaceAll("_"," ");
let domains=[],stages=[],projects=[],tasks=[];
let selectedDomain="",selectedStage="";
function filtered(){
 const q=$("#project-search").value.trim().toLocaleLowerCase("fr");
 const domain=$("#filter-domain").value||selectedDomain,stage=$("#filter-stage").value||selectedStage,status=$("#filter-status").value;
 return projects.filter(p=>(!domain||String(p.domaine_id)===String(domain))&&(!stage||String(p.etape_id)===String(stage))&&(!status||p.statut===status)&&(!q||(p.nom+" "+(p.description||"")).toLocaleLowerCase("fr").includes(q)));
}
function renderProjects(){
 const list=filtered();
 state.textContent=list.length?list.length+" projet(s) affiché(s)":projects.length?"Aucun projet ne correspond aux filtres.":"Aucun projet n’a encore été publié.";
 grid.innerHTML=list.map(p=>{
 const domain=domains.find(d=>d.id===p.domaine_id),stage=stages.find(s=>s.id===p.etape_id);
 const projectTasks=tasks.filter(t=>t.projet_id===p.id);
 const dates=[date(p.date_debut),date(p.date_fin)].filter(Boolean).join(" – ");
 return '<article class="project"><div class="project-top"><span class="tag">'+esc(label(p.statut))+'</span><span class="brand-name">'+esc(domain?.nom||"Domaine non défini")+'</span></div><h3>'+esc(p.nom)+'</h3>'+(p.description?'<p>'+esc(p.description)+'</p>':'')+'<div class="project-top" style="margin-top:12px"><span class="meta">Étape : '+esc(stage?.numero?stage.numero+". ":"")+esc(stage?.titre||"Non définie")+'</span><strong>'+Number(p.progression||0)+' %</strong></div><div class="progress-track"><span style="width:'+Math.max(0,Math.min(100,Number(p.progression)||0))+'%"></span></div>'+(dates?'<div class="meta">'+esc(dates)+'</div>':'')+'<details class="project-tasks"><summary>Activités et tâches ('+projectTasks.length+')</summary><div>'+(projectTasks.length?projectTasks.map(t=>'<p>• '+esc(t.titre)+' — '+esc(label(t.statut))+(t.echeance?' · '+esc(date(t.echeance)):'')+'</p>').join(""):'<p>Aucune tâche publiée pour ce projet.</p>')+'</div></details></article>';
 }).join("");
}
function renderDomains(){
 domainsNode.innerHTML=domains.map(d=>{const count=projects.filter(p=>p.domaine_id===d.id).length;return '<button type="button" class="domain-filter" data-domain="'+d.id+'" aria-pressed="'+(String(selectedDomain)===String(d.id))+'"><strong>'+esc(d.nom)+'</strong><span>'+count+' projet(s)</span></button>';}).join("");
 domainsNode.querySelectorAll("[data-domain]").forEach(b=>b.addEventListener("click",()=>{selectedDomain=selectedDomain===b.dataset.domain?"":b.dataset.domain;$("#filter-domain").value=selectedDomain;renderDomains();renderProjects();}));
}
function renderStages(){
 stagesNode.innerHTML=stages.map(s=>{const count=projects.filter(p=>p.etape_id===s.id).length;return '<button type="button" class="stage-filter" data-stage="'+s.id+'" aria-pressed="'+(String(selectedStage)===String(s.id))+'"><strong>'+s.numero+". "+esc(s.titre)+'</strong><span>'+esc(label(s.statut))+' · '+count+' projet(s)</span></button>';}).join("");
 stagesNode.querySelectorAll("[data-stage]").forEach(b=>b.addEventListener("click",()=>{selectedStage=selectedStage===b.dataset.stage?"":b.dataset.stage;$("#filter-stage").value=selectedStage;renderStages();renderProjects();}));
}
function bindFilters(){
 ["#project-search","#filter-domain","#filter-stage","#filter-status"].forEach(s=>$(s).addEventListener(s==="#project-search"?"input":"change",()=>{if(s==="#filter-domain"){selectedDomain="";renderDomains();}if(s==="#filter-stage"){selectedStage="";renderStages();}renderProjects();}));
 $("#clear-filters").addEventListener("click",()=>{$("#project-search").value="";$("#filter-domain").value="";$("#filter-stage").value="";$("#filter-status").value="";selectedDomain="";selectedStage="";renderDomains();renderStages();renderProjects();});
}
async function init(){
 bindFilters();
 try{
 const [d,s,p]=await Promise.all([
 supabase.from("domaines_projets").select("id,code,nom,ordre").eq("actif",true).order("ordre"),
 supabase.from("etapes_feuille_route").select("id,numero,titre,statut").order("numero"),
 supabase.from("projets").select("id,nom,description,statut,date_debut,date_fin,domaine_id,etape_id,progression").eq("public_visible",true).order("created_at",{ascending:false})
 ]);
 for(const r of [d,s,p])if(r.error)throw r.error;
 domains=d.data||[];stages=s.data||[];projects=p.data||[];
 const ids=projects.map(x=>x.id);
 const t=ids.length?await supabase.from("taches_projets").select("id,projet_id,titre,statut,echeance,ordre").in("projet_id",ids).order("ordre"):{data:[],error:null};
 if(t.error)throw t.error;tasks=t.data||[];
 $("#count-projects").textContent=projects.length;$("#count-domains").textContent=domains.length;
 $("#count-progress").textContent=projects.length?Math.round(projects.reduce((n,p)=>n+Number(p.progression||0),0)/projects.length)+" %":"0 %";
 $("#filter-domain").innerHTML='<option value="">Tous les domaines</option>'+domains.map(d=>'<option value="'+d.id+'">'+esc(d.nom)+'</option>').join("");
 $("#filter-stage").innerHTML='<option value="">Toutes les étapes</option>'+stages.map(s=>'<option value="'+s.id+'">'+s.numero+". "+esc(s.titre)+'</option>').join("");
 renderDomains();renderStages();renderProjects();
 }catch(e){console.error("ADDIBA activités :",e);state.textContent="Impossible de charger les données des activités. Vérifie la connexion et réessaie.";}
}
init();
