import { supabase } from "../../lib/supabase-client.js";
import { bindPeopleForms, loadLeaders, loadEmployees } from "./people.js";
import { loadWorld } from "./world.js";
const $ = (s) => document.querySelector(s);
const notice = $("#notice");
const say = (msg, ok=false) => { notice.textContent=msg; notice.className="notice show"+(ok?" success":""); };
const fail = (e) => { console.error("ADDIBA · erreur du tableau de bord fondateur :", e); const detail = [e?.message, e?.details, e?.hint, e?.code].filter(Boolean).join(" · "); say(detail ? "Action impossible. Détail technique : " + detail : "Action impossible. Vérifiez les informations et les autorisations, puis réessayez."); };
const esc = (v) => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date = (v) => v ? new Date(v+"T00:00:00").toLocaleDateString("fr-FR") : "—";
const money = (v) => Number(v||0).toLocaleString("fr-FR")+" FCFA";
let founderId=null;
async function init(){
 const {data:{user},error}=await supabase.auth.getUser(); if(error||!user){location.replace("connexion.html");return;}
 const {data:profile,error:pe}=await supabase.from("profils").select("id,nom_complet,role").eq("id",user.id).single();
 if(pe||profile?.role!=="fondateur"){await supabase.auth.signOut();location.replace("connexion.html");return;}
 founderId=user.id; $("#founder-name").textContent=profile.nom_complet||"Fondateur ADDIBA";
 bindNav(); await addFounderVaultShortcut(); bindPeopleForms({ founderId, say, fail }); await loadOverview();
}
async function addFounderVaultShortcut(){
 const nav=$("#side-nav");
 if(!nav)return;
 try{
  const {data:isOwner,error}=await supabase.rpc("addiba_founder_vault_is_owner");
  if(error||isOwner!==true)return;
  if(nav.querySelector('[data-founder-vault-link]'))return;
  const link=document.createElement("a");
  link.className="nav";
  link.href="finance/founder-vault.html";
  link.textContent="ADDIBA FOUNDER VAULT";
  link.setAttribute("data-founder-vault-link","true");
  link.setAttribute("aria-label","Ouvrir mon compartiment personnel sécurisé");
  nav.append(link);
 }catch(error){console.warn("ADDIBA · accès coffre non vérifié, raccourci masqué :",error);}
}
function bindNav(){
 const sidebar=document.querySelector(".sidebar");
 const menuToggle=$("#sidebar-toggle");
 const closeMobileMenu=()=>{if(!sidebar||!menuToggle)return;sidebar.classList.remove("is-open");menuToggle.setAttribute("aria-expanded","false");menuToggle.querySelector(".toggle-icon").textContent="☰";};
 menuToggle?.addEventListener("click",()=>{const open=sidebar.classList.toggle("is-open");menuToggle.setAttribute("aria-expanded",String(open));menuToggle.querySelector(".toggle-icon").textContent=open?"×":"☰";});
 document.addEventListener("keydown",event=>{if(event.key==="Escape")closeMobileMenu();});
 document.querySelectorAll("[data-view]").forEach(b=>b.addEventListener("click",()=>{openView(b.dataset.view);closeMobileMenu();}));
 document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>openView(b.dataset.go)));
 document.querySelectorAll("[data-refresh]").forEach(b=>b.addEventListener("click",()=>loadView(b.dataset.refresh)));
 $("#logout-button").addEventListener("click",async()=>{await supabase.auth.signOut();location.href="connexion.html";});
}
async function openView(name){document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id==="view-"+name));document.querySelectorAll("[data-view]").forEach(b=>b.classList.toggle("active",b.dataset.view===name));$("#view-title").textContent=({overview:"Vue générale",companies:"Gestion des entreprises",brands:"Gestion des marques",projects:"Gestion des projets",finance:"Suivi financier",documents:"Documents",messages:"Messages reçus",login:"Connexion",reports:"Rapports",world:"Pilotage mondial",security:"Sécurité",direction:"Direction du groupe",rh:"Ressources humaines"})[name]||name;await loadView(name);}
async function loadView(name){try{if(name==="overview")await loadOverview();if(name==="companies")await loadCompanies();if(name==="brands")await loadBrands();if(name==="direction")await loadLeaders();if(name==="rh")await loadEmployees();if(name==="projects")await loadProjects();if(name==="finance")await loadFinance();if(name==="documents")await loadDocuments();if(name==="messages")await loadMessages();if(name==="login")await loadLogin();if(name==="reports")await loadReports();if(name==="world")await loadWorld({supabase,founderId,say,fail});if(name==="security")await loadSecurity();}catch(e){fail(e);}}
function overviewError(id,label,error,retry){
 const node=$("#"+id);if(!node)return;
 const detail=[error?.message,error?.details,error?.hint,error?.code].filter(Boolean).join(" · ");
 console.error("ADDIBA · "+label,error);
 node.innerHTML='<div class="empty"><strong>Chargement impossible.</strong><p>'+esc(detail||"Une erreur est survenue.")+'</p><button type="button" class="action approve" data-retry>Réessayer</button></div>';
 node.querySelector("[data-retry]")?.addEventListener("click",retry);
}
async function loadOverview(){
 await Promise.allSettled([loadCentralGroupIndicators(),loadOverviewProjects(),loadOverviewFinance(),loadOverviewActivity(),loadOverviewPending()]);
}
async function loadCentralGroupIndicators(){
 const node=$("#central-group-indicators");if(!node)return;
 node.innerHTML='<div class="empty">Actualisation des indicateurs du groupe…</div>';
 const metrics=[
  ["Entreprises","entreprises"],["Marques","marques"],["Collaborateurs","employes"],
  ["Projets","projets"],["Documents","documents"],["Actions et tâches","taches_projets"],
  ["Messages reçus","messages_contact"],["Opérations financières","transactions_financieres"]
 ];
 const results=await Promise.all(metrics.map(async ([label,table])=>{
  try{const {count,error}=await supabase.from(table).select("id",{count:"exact",head:true});if(error)throw error;return {label,count:Number(count||0)};}
  catch(error){console.error("ADDIBA · indicateur "+label,error);return {label,error:error?.message||"Données indisponibles"};}
 }));
 node.innerHTML=results.map(item=>
  '<article class="group-indicator"><span>'+esc(item.label)+'</span>'+
  (item.error?'<strong class="indicator-unavailable">—</strong><small>Donnée indisponible</small>':'<strong>'+item.count.toLocaleString("fr-FR")+'</strong><small>Enregistrements</small>')+
  '</article>').join("")+'<div class="central-indicator-foot" style="grid-column:1/-1">Indicateurs calculés à partir des données enregistrées dans ADDIBA.</div>';
}
async function loadOverviewProjects(){
 const id="overview-project-status";
 try{
  const {data,error}=await supabase.from("projets").select("id,statut");if(error)throw error;
  const rows=[["Idée","idee"],["En préparation","en_preparation"],["En cours","en_cours"],["Suspendu","suspendu"],["Terminé","termine"],["Annulé","annule"]],total=(data||[]).length,node=$("#"+id);
  node.innerHTML=total?'<div class="project-status-summary"><strong>'+total+'</strong><span>projet(s) au total</span></div><div class="project-status-list">'+rows.map(([label,key])=>{const n=data.filter(x=>x.statut===key).length;return '<div class="project-status-row"><div class="project-status-label"><span>'+label+'</span><strong>'+n+'</strong></div><div class="project-status-track"><i style="width:'+Math.round(n/total*100)+'%"></i></div></div>';}).join("")+'</div>':'<div class="empty">Aucun projet enregistré.</div>';
  if($("#stat-projects"))$("#stat-projects").textContent=total;
 }catch(e){overviewError(id,"statuts des projets",e,loadOverviewProjects);}
}
async function loadOverviewFinance(){
 const id="overview-finance";
 try{
  let rows=[],offset=0;while(true){const {data,error}=await supabase.from("transactions_financieres").select("id,type,montant,date_operation,created_at").order("date_operation",{ascending:false}).order("created_at",{ascending:false}).range(offset,offset+999);if(error)throw error;rows=rows.concat(data||[]);if(!data||data.length<1000)break;offset+=1000;}
  const sum=k=>rows.filter(x=>x.type===k).reduce((n,x)=>n+Number(x.montant||0),0),income=sum("revenu"),out=sum("depense"),node=$("#"+id);
  node.innerHTML='<div class="finance-totals"><div><span>Revenus enregistrés</span><strong>'+money(income)+'</strong></div><div><span>Dépenses enregistrées</span><strong>'+money(out)+'</strong></div><div><span>Solde indicatif</span><strong>'+money(income-out)+'</strong></div></div><p class="chart-footnote">'+rows.length.toLocaleString("fr-FR")+' opération(s) chargée(s) · Historique complet.</p>';
 }catch(e){overviewError(id,"performance financière",e,loadOverviewFinance);}
}
async function loadOverviewPending(){
 const id="overview-pending";
 try{
  const {data,error}=await supabase.from("entreprises").select("id,nom,created_at").eq("statut","en_attente").order("created_at",{ascending:false});if(error)throw error;
  const rows=data||[],node=$("#"+id);node.innerHTML=rows.length?rows.slice(0,5).map(x=>'<div class="row-item"><strong>'+esc(x.nom)+'</strong><span>'+date(String(x.created_at).slice(0,10))+'</span><button class="action approve" data-approve="'+x.id+'">Approuver</button></div>').join(""):'<div class="empty">Aucune demande en attente.</div>';
  node.querySelectorAll("[data-approve]").forEach(btn=>btn.addEventListener("click",()=>setCompanyStatus(btn.dataset.approve,"approuvee")));
  if($("#stat-pending"))$("#stat-pending").textContent=rows.length;
 }catch(e){overviewError(id,"demandes en attente",e,loadOverviewPending);}
}
async function loadOverviewActivity(){
 const id="overview-activity";
 try{
  const [c,p]=await Promise.all([supabase.from("entreprises").select("id,nom,statut,created_at").order("created_at",{ascending:false}).limit(5),supabase.from("projets").select("id,nom,statut,created_at").order("created_at",{ascending:false}).limit(5)]);
  if(c.error)throw c.error;if(p.error)throw p.error;
  const rows=[...(c.data||[]).map(x=>({...x,kind:"Entreprise"})),...(p.data||[]).map(x=>({...x,kind:"Projet"}))].sort((x,y)=>new Date(y.created_at)-new Date(x.created_at)).slice(0,5),node=$("#"+id);
  node.innerHTML=rows.length?rows.map(x=>'<div class="activity-row"><span class="activity-mark"></span><div><strong>'+esc(x.nom)+'</strong><small>'+esc(x.kind)+' · '+date(String(x.created_at).slice(0,10))+'</small></div><span class="pill">'+esc(x.statut||"Enregistré")+'</span></div>').join(""):'<div class="empty">Aucune activité enregistrée.</div>';
 }catch(e){overviewError(id,"activité récente",e,loadOverviewActivity);}
}
async function loadCompanies(){
 const {data,error}=await supabase.from("entreprises").select("id,nom,pays,secteur,email,telephone,statut,created_at").order("created_at",{ascending:false});if(error)throw error;
 $("#companies-list").innerHTML=data.length?'<table><thead><tr><th>Entreprise</th><th>Pays / secteur</th><th>Contact</th><th>Statut</th><th>Actions</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+date(x.created_at.slice(0,10))+'</small></td><td>'+esc(x.pays)+'<br>'+esc(x.secteur||"—")+'</td><td>'+esc(x.email||"—")+'<br>'+esc(x.telephone||"")+'</td><td><span class="pill '+(x.statut==="approuvee"?"good":x.statut==="en_attente"?"warn":"")+'">'+esc(x.statut)+'</span></td><td>'+(x.statut==="en_attente"?'<button class="action approve" data-status="approuvee" data-id="'+x.id+'">Approuver</button><button class="action reject" data-status="refusee" data-id="'+x.id+'">Refuser</button>':x.statut==="approuvee"?'<button class="action reject" data-status="suspendue" data-id="'+x.id+'">Suspendre</button>':'<button class="action approve" data-status="approuvee" data-id="'+x.id+'">Réactiver</button>')+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucune entreprise enregistrée.</div>';
 $("#companies-list").querySelectorAll("[data-status]").forEach(b=>b.onclick=()=>setCompanyStatus(b.dataset.id,b.dataset.status));
}
async function setCompanyStatus(id,status){const {error}=await supabase.from("entreprises").update({statut:status}).eq("id",id);if(error){fail(error);return;}say("Statut de l'entreprise mis à jour.",true);await loadCompanies();await loadOverview();}
async function loadBrands(){
 const {data,error}=await supabase.from("marques").select("id,nom,slug,description,statut").order("nom");if(error)throw error;
 $("#brands-list").innerHTML='<table><thead><tr><th>Marque</th><th>Description</th><th>Statut</th><th>Modifier</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+esc(x.slug)+'</small></td><td>'+esc(x.description||"—")+'</td><td><span class="pill">'+esc(x.statut)+'</span></td><td><select data-brand-status="'+x.id+'"><option value="en_preparation" '+(x.statut==="en_preparation"?"selected":"")+'>En préparation</option><option value="active" '+(x.statut==="active"?"selected":"")+'>Active</option><option value="inactive" '+(x.statut==="inactive"?"selected":"")+'>Inactive</option></select></td></tr>').join("")+'</tbody></table>';
 $("#brands-list").querySelectorAll("[data-brand-status]").forEach(s=>s.onchange=async()=>{const {error}=await supabase.from("marques").update({statut:s.value}).eq("id",s.dataset.brandStatus);if(error)fail(error);else say("Statut de marque mis à jour.",true);});
 const sel=$("#project-brand");sel.innerHTML='<option value="">Aucune marque</option>'+data.map(x=>'<option value="'+x.id+'">'+esc(x.nom)+'</option>').join("");
}
$("#brand-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const nom=String(f.get("nom")).trim();const slug=nom.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");const {error}=await supabase.from("marques").insert({nom,slug,statut:f.get("statut"),description:f.get("description")});if(error)fail(error);else{form.reset();say("Marque créée.",true);await loadBrands();}});
async function loadProjects(){
 const [projectsResult,domainsResult,stagesResult]=await Promise.all([
  supabase.from("projets").select("id,nom,description,statut,date_debut,date_fin,public_visible,marque_id,domaine_id,etape_id,progression,marques(nom)").order("created_at",{ascending:false}),
  supabase.from("domaines_projets").select("id,nom,ordre").eq("actif",true).order("ordre"),
  supabase.from("etapes_feuille_route").select("id,numero,titre,statut").order("numero")
 ]);
 if(projectsResult.error)throw projectsResult.error;if(domainsResult.error)throw domainsResult.error;if(stagesResult.error)throw stagesResult.error;
 const data=projectsResult.data||[],domains=domainsResult.data||[],stages=stagesResult.data||[];
 const domainSelect=$("#project-domain"),stageSelect=$("#project-stage");
 if(domainSelect)domainSelect.innerHTML='<option value="">Choisir un domaine</option>'+domains.map(x=>'<option value="'+x.id+'">'+esc(x.nom)+'</option>').join("");
 if(stageSelect)stageSelect.innerHTML='<option value="">Choisir une étape</option>'+stages.map(x=>'<option value="'+x.id+'">'+x.numero+'. '+esc(x.titre)+'</option>').join("");
 const taskProject=$("#task-project");if(taskProject)taskProject.innerHTML='<option value="">Action générale du groupe ADDIBA</option>'+data.map(x=>'<option value="'+x.id+'">'+esc(x.nom)+'</option>').join("");const taskStage=$("#task-stage");if(taskStage)taskStage.innerHTML='<option value="">Aucune étape précise</option>'+stages.map(x=>'<option value="'+x.id+'">'+x.numero+'. '+esc(x.titre)+'</option>').join("");
 $("#projects-list").innerHTML=data.length?'<table><thead><tr><th>Projet</th><th>Domaine / étape</th><th>Progression</th><th>Dates</th><th>Statut</th><th>Publication</th><th>Action</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+esc(x.description||"")+'</small></td><td>'+esc(domains.find(d=>d.id===x.domaine_id)?.nom||"—")+'<br><small>'+esc(stages.find(s=>s.id===x.etape_id)?.titre||"Étape non définie")+'</small></td><td><strong>'+Number(x.progression||0)+' %</strong><div class="project-status-track"><i style="width:'+Number(x.progression||0)+'%"></i></div></td><td>'+date(x.date_debut)+' – '+date(x.date_fin)+'</td><td>'+esc(x.statut)+'</td><td><span class="pill '+(x.public_visible?"good":"")+'">'+(x.public_visible?"Public":"Privé")+'</span></td><td><button class="action '+(x.public_visible?"reject":"approve")+'" data-toggle-project="'+x.id+'" data-visible="'+(!x.public_visible)+'">'+(x.public_visible?"Dépublier":"Publier")+'</button><button class="action" data-edit-project="'+x.id+'">Modifier</button><button class="action reject" data-delete-project="'+x.id+'">Supprimer</button></td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucun projet.</div>';
 const [stageRows,taskRows]=await Promise.all([
  supabase.from("etapes_feuille_route").select("id,numero,titre,description,statut,date_debut,date_fin").order("numero"),
  supabase.from("taches_projets").select("id,projet_id,etape_id,titre,description,statut,echeance,date_debut,priorite,responsable,resultat_attendu,resultat_obtenu,terminee_le").order("ordre").order("created_at",{ascending:false})
 ]);
 if(stageRows.error)throw stageRows.error;if(taskRows.error)throw taskRows.error;
 const allTasks=taskRows.data||[],stageData=stageRows.data||[];
 const completedStages=stageData.filter(s=>s.statut==="terminee").length,activeStages=stageData.filter(s=>s.statut==="en_cours").length;
 const roadmapPercent=stageData.length?Math.round(stageData.reduce((sum,s)=>{const linked=allTasks.filter(t=>t.etape_id===s.id);return sum+(linked.length?linked.filter(t=>t.statut==="terminee").length/linked.length*100:(s.statut==="terminee"?100:s.statut==="en_cours"?50:0));},0)/stageData.length):0;
 $("#roadmap-admin-list").innerHTML='<div class="finance-totals"><div><span>Étapes terminées</span><strong>'+completedStages+' / '+stageData.length+'</strong></div><div><span>Étapes en cours</span><strong>'+activeStages+'</strong></div><div><span>Progression indicative</span><strong>'+roadmapPercent+' %</strong></div><div><span>Actions enregistrées</span><strong>'+allTasks.length+'</strong></div></div>'+stageData.map(s=>{const linked=allTasks.filter(t=>t.etape_id===s.id),done=linked.filter(t=>t.statut==="terminee").length,pct=linked.length?Math.round(done/linked.length*100):(s.statut==="terminee"?100:s.statut==="en_cours"?50:0);return '<div class="row-item roadmap-stage"><div><strong>'+s.numero+'. '+esc(s.titre)+'</strong><br><small>'+esc(s.description)+'</small><div class="project-status-track"><i style="width:'+pct+'%"></i></div><small>'+done+' / '+linked.length+' action(s) terminée(s) · '+pct+' %</small></div><div class="roadmap-controls"><select data-stage-status="'+s.id+'"><option value="a_faire" '+(s.statut==="a_faire"?"selected":"")+'>À faire</option><option value="en_cours" '+(s.statut==="en_cours"?"selected":"")+'>En cours</option><option value="terminee" '+(s.statut==="terminee"?"selected":"")+'>Terminée</option></select><input aria-label="Date de début étape '+s.numero+'" type="date" data-stage-date="date_debut" data-stage-id="'+s.id+'" value="'+(s.date_debut||'')+'"><input aria-label="Date de fin étape '+s.numero+'" type="date" data-stage-date="date_fin" data-stage-id="'+s.id+'" value="'+(s.date_fin||'')+'"></div></div>';}).join("");
 $("#roadmap-admin-list").querySelectorAll("[data-stage-status]").forEach(sel=>sel.onchange=async()=>{const current=stageData.find(s=>String(s.id)===sel.dataset.stageStatus),patch={statut:sel.value,updated_at:new Date().toISOString()};if(sel.value==="terminee")patch.date_fin=new Date().toISOString().slice(0,10);if(sel.value==="en_cours"&&!current?.date_debut)patch.date_debut=new Date().toISOString().slice(0,10);const {error}=await supabase.from("etapes_feuille_route").update(patch).eq("id",sel.dataset.stageStatus);if(error)fail(error);else{say("Étape de la feuille de route mise à jour.",true);await loadProjects();}});
 $("#roadmap-admin-list").querySelectorAll("[data-stage-date]").forEach(inp=>inp.onchange=async()=>{const patch={[inp.dataset.stageDate]:inp.value||null,updated_at:new Date().toISOString()};const {error}=await supabase.from("etapes_feuille_route").update(patch).eq("id",inp.dataset.stageId);if(error)fail(error);else say("Dates de l’étape enregistrées.",true);});
 $("#project-tasks-admin").innerHTML=allTasks.length?'<table><thead><tr><th>Action / type</th><th>Étape</th><th>Priorité / responsable</th><th>Dates</th><th>Statut</th><th>Actions</th></tr></thead><tbody>'+allTasks.map(t=>{const project=data.find(p=>p.id===t.projet_id),stage=stageData.find(s=>s.id===t.etape_id);return '<tr><td><strong>'+esc(t.titre)+'</strong><br><small>'+(project?'Projet : '+esc(project.nom):'Action générale du groupe ADDIBA')+'</small><br><small>'+esc(t.description||'')+'</small><br><small>Résultat attendu : '+esc(t.resultat_attendu||'À définir')+'</small><br><small>Résultat obtenu : '+esc(t.resultat_obtenu||'À renseigner')+'</small></td><td>'+esc(stage?stage.numero+'. '+stage.titre:'Non rattachée')+'</td><td>'+esc(t.priorite||'normale')+'<br><small>'+esc(t.responsable||'Non attribué')+'</small></td><td>Début : '+date(t.date_debut)+'<br>Échéance : '+date(t.echeance)+'</td><td><select data-task-status="'+t.id+'"><option value="a_faire" '+(t.statut==="a_faire"?"selected":"") +'>À faire</option><option value="en_cours" '+(t.statut==="en_cours"?"selected":"") +'>En cours</option><option value="terminee" '+(t.statut==="terminee"?"selected":"") +'>Terminée</option></select></td><td><button class="action" data-edit-task="'+t.id+'">Modifier</button><button class="action reject" data-task-delete="'+t.id+'">Supprimer</button></td></tr>';}).join('')+'</tbody></table>':'<div class="empty">Aucune action enregistrée. Tu peux créer des actions générales sans projet.</div>';
 $("#project-tasks-admin").querySelectorAll("[data-task-status]").forEach(sel=>sel.onchange=async()=>{const patch={statut:sel.value,updated_at:new Date().toISOString(),terminee_le:sel.value==="terminee"?new Date().toISOString():null};const {error}=await supabase.from("taches_projets").update(patch).eq("id",sel.dataset.taskStatus);if(error)fail(error);else{say("Statut de la tâche mis à jour.",true);await loadProjects();}});
 $("#project-tasks-admin").querySelectorAll("[data-edit-task]").forEach(btn=>btn.onclick=()=>{const t=allTasks.find(x=>x.id===btn.dataset.editTask);if(!t)return;const form=$("#project-task-form");for(const [k,v] of Object.entries({task_id:t.id,projet_id:t.projet_id||"",etape_id:t.etape_id||"",titre:t.titre||"",description:t.description||"",date_debut:t.date_debut||"",echeance:t.echeance||"",priorite:t.priorite||"normale",responsable:t.responsable||"",resultat_attendu:t.resultat_attendu||"",resultat_obtenu:t.resultat_obtenu||""})){const el=form.elements.namedItem(k);if(el)el.value=v;}form.querySelector("button.primary").textContent="Enregistrer les modifications";form.scrollIntoView({behavior:"smooth",block:"center"});});
 $("#project-tasks-admin").querySelectorAll("[data-task-delete]").forEach(btn=>btn.onclick=async()=>{if(!confirm("Supprimer cette tâche ?"))return;const {error}=await supabase.from("taches_projets").delete().eq("id",btn.dataset.taskDelete);if(error)fail(error);else{say("Tâche supprimée.",true);await loadProjects();}});
 $("#projects-list").querySelectorAll("[data-edit-project]").forEach(b=>b.onclick=()=>{const x=data.find(p=>p.id===b.dataset.editProject);if(!x)return;const form=$("#project-form");form.elements.namedItem("project_id").value=x.id;form.elements.namedItem("nom").value=x.nom||"";form.elements.namedItem("description").value=x.description||"";form.elements.namedItem("marque_id").value=x.marque_id||"";form.elements.namedItem("domaine_id").value=x.domaine_id||"";form.elements.namedItem("etape_id").value=x.etape_id||"";form.elements.namedItem("progression").value=x.progression||0;form.elements.namedItem("statut").value=x.statut||"en_preparation";form.elements.namedItem("date_debut").value=x.date_debut||"";form.elements.namedItem("date_fin").value=x.date_fin||"";form.elements.namedItem("public_visible").checked=!!x.public_visible;form.querySelector("button.primary").textContent="Enregistrer les modifications";form.scrollIntoView({behavior:"smooth",block:"center"});});
 $("#projects-list").querySelectorAll("[data-toggle-project]").forEach(b=>b.onclick=async()=>{const {error}=await supabase.from("projets").update({public_visible:b.dataset.visible==="true"}).eq("id",b.dataset.toggleProject);if(error)fail(error);else{say("Publication du projet mise à jour.",true);await loadProjects();}});
 $("#projects-list").querySelectorAll("[data-delete-project]").forEach(b=>b.onclick=async()=>{if(!confirm("Supprimer définitivement ce projet ?"))return;const {error}=await supabase.from("projets").delete().eq("id",b.dataset.deleteProject);if(error)fail(error);else{say("Projet supprimé.",true);await loadProjects();}});
}
$("#project-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const payload={nom:String(f.get("nom")).trim(),description:String(f.get("description")||"").trim(),marque_id:f.get("marque_id")?Number(f.get("marque_id")):null,domaine_id:f.get("domaine_id")?Number(f.get("domaine_id")):null,etape_id:f.get("etape_id")?Number(f.get("etape_id")):null,progression:Math.max(0,Math.min(100,Number(f.get("progression")||0))),statut:f.get("statut"),date_debut:f.get("date_debut")||null,date_fin:f.get("date_fin")||null,public_visible:f.get("public_visible")==="on",created_by:founderId};if(payload.date_debut&&payload.date_fin&&payload.date_fin<payload.date_debut){say("La date de fin doit être postérieure à la date de début.");return;}const projectId=String(f.get("project_id")||"");const result=projectId?await supabase.from("projets").update(payload).eq("id",projectId):await supabase.from("projets").insert(payload);if(result.error)fail(result.error);else{form.reset();form.elements.namedItem("project_id").value="";form.querySelector("button.primary").textContent="Créer le projet";say(projectId?"Projet mis à jour.":"Projet créé.",true);await loadProjects();await loadOverview();}});
$("#project-task-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget,f=new FormData(form),taskId=String(f.get("task_id")||"");const payload={projet_id:f.get("projet_id")||null,etape_id:f.get("etape_id")?Number(f.get("etape_id")):null,titre:String(f.get("titre")||"").trim(),description:String(f.get("description")||"").trim()||null,date_debut:f.get("date_debut")||null,echeance:f.get("echeance")||null,priorite:f.get("priorite")||"normale",responsable:String(f.get("responsable")||"").trim()||null,resultat_attendu:String(f.get("resultat_attendu")||"").trim()||null,resultat_obtenu:String(f.get("resultat_obtenu")||"").trim()||null,created_by:founderId,updated_at:new Date().toISOString()};if(!payload.titre){say("Le titre de l’action est obligatoire.");return;}if(payload.date_debut&&payload.echeance&&payload.echeance<payload.date_debut){say("L’échéance doit être postérieure à la date de début.");return;}const result=taskId?await supabase.from("taches_projets").update(payload).eq("id",taskId):await supabase.from("taches_projets").insert(payload);if(result.error)fail(result.error);else{form.reset();form.elements.namedItem("task_id").value="";form.querySelector("button.primary").textContent="Ajouter l’action";say(taskId?"Action mise à jour.":"Action générale ou liée à un projet ajoutée.",true);await loadProjects();await loadOverview();}});
async function loadFinance(){
 const pageSize=1000;let data=[];let from=0;
 while(true){
  const {data:page,error}=await supabase.from("transactions_financieres").select("id,libelle,type,montant,categorie,date_operation,description,devise,created_at").order("date_operation",{ascending:false}).order("created_at",{ascending:false}).range(from,from+pageSize-1);
  if(error)throw error;
  data=data.concat(page||[]);
  if(!page||page.length<pageSize)break;
  from+=pageSize;
 }
 const total=(type)=>data.filter(x=>x.type===type).reduce((sum,x)=>sum+Number(x.montant||0),0);
 const revenue=total("revenu"),expense=total("depense"),balance=revenue-expense,movements=revenue+expense;
 const summary='<div class="finance-totals finance-totals-four"><div><span>Total des revenus</span><strong>'+money(revenue)+'</strong></div><div><span>Total des dépenses</span><strong>'+money(expense)+'</strong></div><div><span>Solde net</span><strong>'+money(balance)+'</strong></div><div><span>Total général des opérations</span><strong>'+money(movements)+'</strong></div></div><p class="finance-total-note">'+data.length+' opération(s) comptabilisée(s) · Calcul automatique sur tout l’historique enregistré.</p>';
 const table=data.length?'<table><thead><tr><th>Date</th><th>Libellé</th><th>Type</th><th>Montant</th><th>Catégorie</th></tr></thead><tbody>'+data.map(x=>'<tr><td>'+date(x.date_operation)+'</td><td>'+esc(x.libelle)+'</td><td>'+esc(x.type)+'</td><td>'+money(x.montant)+'</td><td>'+esc(x.categorie||"—")+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucune opération enregistrée.</div>';
 $("#finance-list").innerHTML=summary+table;
}
$("#finance-form").addEventListener("submit",async e=>{e.preventDefault();const form=e.currentTarget;const f=new FormData(form);const {error}=await supabase.from("transactions_financieres").insert({libelle:String(f.get("libelle")).trim(),type:f.get("type"),montant:Number(f.get("montant")),date_operation:f.get("date_operation"),categorie:f.get("categorie")||"autre",description:f.get("description")||null,devise:"XOF",});if(error)fail(error);else{form.reset();say("Opération enregistrée.",true);await loadFinance();await loadOverview();}});
async function loadDocuments(){
 const {data,error}=await supabase.from("documents").select("id,nom,description,chemin_fichier,categorie,created_at").order("created_at",{ascending:false});
 if(error)throw error;
 const rows=data||[];
 $("#documents-list").innerHTML=rows.length?'<p class="finance-total-note">'+rows.length.toLocaleString("fr-FR")+' document(s) enregistré(s) dans l’espace privé.</p><table><thead><tr><th>Document</th><th>Catégorie</th><th>Date</th><th>Fichier</th></tr></thead><tbody>'+rows.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br><small>'+esc(x.description||"")+'</small></td><td>'+esc(x.categorie||"—")+'</td><td>'+date(String(x.created_at||"").slice(0,10))+'</td><td><button class="action approve" type="button" data-doc="'+esc(x.chemin_fichier)+'">Ouvrir</button></td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucun document.</div>';
 $("#documents-list").querySelectorAll("[data-doc]").forEach(b=>b.onclick=async()=>{
  b.disabled=true;
  try{const {data,error}=await supabase.storage.from("addiba-documents").createSignedUrl(b.dataset.doc,60);if(error)throw error;const opened=window.open(data.signedUrl,"_blank","noopener");if(!opened)say("Le navigateur a bloqué l’ouverture. Autorise les fenêtres contextuelles puis réessaie.");}
  catch(error){fail(error);}finally{b.disabled=false;}
 });
}
$("#document-form").addEventListener("submit",async e=>{
 e.preventDefault();
 const form=e.currentTarget,button=form.querySelector("button"),f=new FormData(form),file=f.get("file");
 if(!String(f.get("nom")||"").trim()){say("Donne un nom au document.");return;}
 if(!file||!file.size){say("Sélectionne un fichier avant de continuer.");return;}
 if(file.size>50*1024*1024){say("Le fichier dépasse la limite configurée de 50 Mo.");return;}
 if(!/\.(pdf|doc|docx|xls|xlsx|ppt|pptx|png|jpe?g|webp|txt|csv)$/i.test(file.name)){say("Format non accepté. Utilise PDF, Office, image, TXT ou CSV.");return;}
 button.disabled=true;button.textContent="Téléversement…";
 let path=null;
 try{
  path=founderId+"/"+crypto.randomUUID()+"-"+file.name.replace(/[^a-zA-Z0-9._-]/g,"_");
  const {error:up}=await supabase.storage.from("addiba-documents").upload(path,file,{upsert:false,contentType:file.type||"application/octet-stream"});
  if(up)throw up;
  const {error}=await supabase.from("documents").insert({nom:String(f.get("nom")).trim(),description:String(f.get("description")||"").trim()||null,chemin_fichier:path,categorie:String(f.get("categorie")||"autre"),created_by:founderId});
  if(error){const cleanup=await supabase.storage.from("addiba-documents").remove([path]);if(cleanup.error)console.error("ADDIBA · nettoyage du fichier orphelin impossible :",cleanup.error);throw error;}
  form.reset();say("Document téléversé dans l’espace privé.",true);await loadDocuments();
 }catch(error){fail(error);}finally{button.disabled=false;button.textContent="Téléverser le document";}
});
async function loadMessages(){
 const {data,error}=await supabase.from("messages_contact")
  .select("id,nom,email,telephone,categorie,sujet,message,statut,created_at")
  .order("created_at",{ascending:false}).limit(100);
 if(error)throw error;
 const categoryLabel={informations_generales:"Informations générales",partenariat:"Partenariat",assistance:"Assistance",autre:"Autre"};
 $("#messages-list").innerHTML=data.length?'<table><thead><tr><th>Expéditeur</th><th>Sujet / catégorie</th><th>Message</th><th>Statut</th><th>Action</th></tr></thead><tbody>'+data.map(x=>'<tr><td><strong>'+esc(x.nom)+'</strong><br>'+esc(x.email)+(x.telephone?'<br>'+esc(x.telephone):'')+'</td><td>'+esc(x.sujet||"—")+'<br><small>'+esc(categoryLabel[x.categorie]||x.categorie||"—")+'</small></td><td>'+esc(x.message)+'</td><td>'+esc(x.statut)+'</td><td>'+(x.statut==="non_lu"?'<button class="action approve" data-message="'+x.id+'">Marquer lu</button>':"—")+'</td></tr>').join("")+'</tbody></table>':'<div class="empty">Aucun message reçu.</div>';
 $("#messages-list").querySelectorAll("[data-message]").forEach(b=>b.onclick=async()=>{const {error}=await supabase.from("messages_contact").update({statut:"lu"}).eq("id",b.dataset.message);if(error)fail(error);else{say("Message marqué comme lu.",true);await loadMessages();}});
}
async function loadLogin(){
 const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;
 const {data:{session},error:se}=await supabase.auth.getSession();if(se)throw se;
 const created=user?.created_at?new Date(user.created_at).toLocaleString("fr-FR"):"—";
 const expiry=session?.expires_at?new Date(session.expires_at*1000).toLocaleString("fr-FR"):"—";
 $("#login-content").innerHTML='<article class="info-card"><span>Compte connecté</span><strong>'+esc(user?.email||"—")+'</strong><small>Identifiant : '+esc(user?.id||"—")+'</small></article><article class="info-card"><span>État de session</span><strong class="status-online">Session active</strong><small>Expiration estimée : '+esc(expiry)+'</small></article><article class="info-card"><span>Compte créé le</span><strong>'+esc(created)+'</strong><small>Authentification gérée par Supabase Auth</small></article>';
}
async function loadReports(){
 const [co,br,pr,em]=await Promise.all([
  supabase.from("entreprises").select("id,statut"),
  supabase.from("marques").select("id,statut"),
  supabase.from("projets").select("id,statut,public_visible"),
  supabase.from("employes").select("id,statut")
 ]);
 for(const x of [co,br,pr,em])if(x.error)throw x.error;

 // Les rapports financiers parcourent tout l'historique, sans dépendre de la limite
 // implicite de lignes renvoyées par une seule requête PostgREST.
 const pageSize=1000;let transactions=[];let from=0;
 while(true){
  const {data:page,error}=await supabase.from("transactions_financieres")
   .select("type,montant")
   .order("created_at",{ascending:true})
   .range(from,from+pageSize-1);
  if(error)throw error;
  transactions=transactions.concat(page||[]);
  if(!page||page.length<pageSize)break;
  from+=pageSize;
 }
 const total=(type)=>transactions.filter(x=>x.type===type).reduce((s,x)=>s+Number(x.montant||0),0);
 const cards=[["Entreprises",co.data.length],["Marques actives",br.data.filter(x=>x.statut==="active").length],["Projets publics",pr.data.filter(x=>x.public_visible).length],["Employés",em.data.length],["Revenus enregistrés",money(total("revenu"))],["Dépenses enregistrées",money(total("depense"))]];
 $("#reports-content").innerHTML='<div class="stats report-stats">'+cards.map(x=>'<article><span>'+esc(x[0])+'</span><strong>'+esc(x[1])+'</strong><small>Données actuellement enregistrées</small></article>').join("")+'</div><div class="empty">Rapport calculé à partir de '+transactions.length.toLocaleString("fr-FR")+' opérations financières. Ces indicateurs sont un aperçu de gestion et ne constituent pas des états financiers certifiés.</div>';
}

async function loadSecurity(){
 const {data:{user},error}=await supabase.auth.getUser();if(error)throw error;
 const {data:{session},error:se}=await supabase.auth.getSession();if(se)throw se;
 $("#security-content").innerHTML='<div class="security-grid"><article class="info-card"><span>Authentification</span><strong class="status-online">Active</strong><small>Compte : '+esc(user?.email||"—")+'</small></article><article class="info-card"><span>Rôle applicatif</span><strong>Fondateur</strong><small>Le rôle est vérifié depuis la table profils à l’ouverture de cet espace.</small></article><article class="info-card"><span>Jeton de session</span><strong>'+(session?.access_token?"Présent":"Absent")+'</strong><small>Ne partagez jamais vos jetons ni vos clés secrètes.</small></article></div><div class="security-note"><strong>Contrôles à maintenir</strong><ul><li>Conserver les politiques RLS activées sur les tables exposées.</li><li>Ne jamais placer une clé service_role dans le navigateur.</li><li>Protéger le compte fondateur avec un mot de passe unique et la MFA si elle est activée sur le projet.</li><li>Vérifier régulièrement les politiques d’accès et les journaux Auth dans le tableau de bord Supabase.</li></ul><p>Cette page ne prétend pas afficher l’historique complet des connexions : celui-ci doit être consulté dans les journaux Auth de Supabase.</p></div>';
}

init().catch(fail);
