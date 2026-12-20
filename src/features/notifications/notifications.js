import { supabase } from "../../lib/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const state = { rows: [], filter: "all", user: null };

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function dateLabel(value) {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "" : new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium", timeStyle: "short"
  }).format(date);
}
function safeLink(value) {
  const link = String(value || "").trim();
  if (!link) return "";
  if (/^(https?:\/\/|\.\.?\/|#)/i.test(link)) return link;
  return "";
}
function notice(message, error = false) {
  const el = $("#notification-notice");
  el.hidden = !message;
  el.textContent = message || "";
  el.classList.toggle("error", Boolean(error));
}
function updateSummary() {
  $("#notification-total").textContent = String(state.rows.length);
  $("#notification-unread").textContent = String(state.rows.filter(row => !row.lu_le).length);
  $("#mark-all-read").disabled = !state.rows.some(row => !row.lu_le);
}
function render() {
  const rows = state.filter === "unread" ? state.rows.filter(row => !row.lu_le) : state.rows;
  updateSummary();
  if (!rows.length) {
    $("#notifications-list").innerHTML = '<div class="notification-empty"><strong>' +
      (state.filter === "unread" ? "Aucune notification non lue" : "Aucune notification pour le moment") +
      '</strong><span>Les alertes et mises à jour destinées à ce compte apparaîtront ici.</span></div>';
    return;
  }
  $("#notifications-list").innerHTML = rows.map(row => {
    const link = safeLink(row.lien);
    const icon = ({projet:"▦",entreprise:"▣",securite:"◆",paiement:"◈",systeme:"⚙",information:"●"})[row.type] || "●";
    return '<article class="notification-item ' + (!row.lu_le ? "unread" : "") + '">' +
      '<div class="notification-icon" aria-hidden="true">' + icon + '</div>' +
      '<div class="notification-body"><h2>' + escapeHtml(row.titre) + '</h2><p>' + escapeHtml(row.message) + '</p>' +
      '<div class="notification-meta">' + escapeHtml(dateLabel(row.created_at)) + (row.lu_le ? " · Lue" : " · Non lue") + '</div>' +
      '<div class="notification-actions">' +
      (link ? '<a href="' + escapeHtml(link) + '">Ouvrir le contenu →</a>' : "") +
      (!row.lu_le ? '<button type="button" data-mark-read="' + escapeHtml(row.id) + '">Marquer comme lue</button>' : "") +
      '</div></div></article>';
  }).join("");
  $("#notifications-list").querySelectorAll("[data-mark-read]").forEach(button => {
    button.addEventListener("click", () => markRead(button.dataset.markRead));
  });
}
async function loadNotifications() {
  const { data, error } = await supabase.from("notifications")
    .select("id,titre,message,type,lien,lu_le,created_at")
    .eq("user_id", state.user.id)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  state.rows = data || [];
  render();
}
async function markRead(id) {
  const { error } = await supabase.from("notifications")
    .update({ lu_le: new Date().toISOString() })
    .eq("id", id).eq("user_id", state.user.id).is("lu_le", null);
  if (error) { notice("Impossible de mettre cette notification à jour : " + error.message, true); return; }
  const row = state.rows.find(item => item.id === id);
  if (row) row.lu_le = new Date().toISOString();
  notice("Notification marquée comme lue.");
  render();
}
async function markAllRead() {
  const { error } = await supabase.from("notifications")
    .update({ lu_le: new Date().toISOString() })
    .eq("user_id", state.user.id).is("lu_le", null);
  if (error) { notice("Impossible de mettre les notifications à jour : " + error.message, true); return; }
  const now = new Date().toISOString();
  state.rows.forEach(row => { if (!row.lu_le) row.lu_le = now; });
  notice("Toutes les notifications ont été marquées comme lues.");
  render();
}
async function init() {
  $("#notifications-list").addEventListener("click", event => {
    const link = event.target.closest("a");
    if (link) {
      const rowEl = link.closest(".notification-item");
      const button = rowEl?.querySelector("[data-mark-read]");
      if (button) markRead(button.dataset.markRead);
    }
  });
  $("#mark-all-read").addEventListener("click", markAllRead);
  document.querySelectorAll("[data-filter]").forEach(button => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach(item =>
        item.setAttribute("aria-pressed", String(item === button)));
      render();
    });
  });
  const { data, error } = await supabase.auth.getSession();
  if (error) { notice(error.message, true); $("#notifications-list").innerHTML = '<div class="notification-error">La session ne peut pas être vérifiée.</div>'; return; }
  state.user = data.session?.user || null;
  if (!state.user) {
    $("#notifications-list").innerHTML = '<div class="notification-empty"><strong>Connexion nécessaire</strong><span>Connectez-vous à ADDIBA pour consulter les notifications de votre compte.</span><div class="notification-actions" style="justify-content:center"><a href="./connexion.html?redirect=notifications.html">Se connecter →</a></div></div>';
    $("#notification-total").textContent = "0";
    $("#notification-unread").textContent = "0";
    return;
  }
  try { await loadNotifications(); }
  catch (error) {
    console.error("ADDIBA notifications:", error);
    notice("Le centre de notifications n’a pas pu charger les données : " + (error?.message || "erreur inconnue"), true);
    $("#notifications-list").innerHTML = '<div class="notification-error">Erreur de chargement. Actualisez la page pour réessayer.</div>';
  }
}
init();
