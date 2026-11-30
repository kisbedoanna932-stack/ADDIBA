import { supabase } from "../../lib/supabase-client.js";
const state=document.querySelector("#projects-state");
const grid=document.querySelector("#projects-grid");
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const d=v=>v?new Date(v+"T00:00:00").toLocaleDateString("fr-FR"):"";
const labels={preparation:"En préparation",en_preparation:"En préparation",en_cours:"En cours",termine:"Terminé",terminee:"Terminé",termine:"Terminé",suspendu:"En pause",en_pause:"En pause"};
const statusLabel=v=>labels[String(v||"").toLowerCase()]||String(v||"Statut à préciser").replaceAll("_"," ");
const {data,error}=await supabase.from("projets").select("nom,description,statut,date_debut,date_fin,progression,marques(nom)").eq("est_public",true).order("created_at",{ascending:false});
if(error){console.error("ADDIBA projets:",error);state.textContent="Les projets ne peuvent pas être chargés pour le moment. Veuillez réessayer plus tard.";}
else if(!data?.length){state.textContent="Aucun projet n'a encore été publié. Les initiatives validées par la direction apparaîtront ici.";}
else{
 state.remove();
 grid.innerHTML=data.map(p=>{
  const raw=Number(p.progression);
  const hasProgress=Number.isFinite(raw)&&p.progression!==null&&p.progression!==""; 
  const progress=Math.max(0,Math.min(100,raw));
  const dates=[p.date_debut? "Début : "+d(p.date_debut):"",p.date_fin?"Échéance : "+d(p.date_fin):""].filter(Boolean).join(" · ");
  return '<article class="project-card"><div class="project-top"><span class="tag">'+esc(statusLabel(p.statut))+'</span><span class="project-brand">'+esc(p.marques?.nom||"Groupe ADDIBA")+'</span></div><h3>'+esc(p.nom)+'</h3><p>'+esc(p.description||"Présentation prochainement disponible.")+'</p>'+(hasProgress?'<div class="progress-label"><span>Progression déclarée</span><strong>'+progress+'%</strong></div><div class="progress-track" role="progressbar" aria-label="Progression du projet" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+progress+'"><span style="width:'+progress+'%"></span></div>':"")+(dates?'<div class="project-dates">'+esc(dates)+'</div>':"")+'</article>';
 }).join("");
}