import { supabase } from "../../lib/supabase-client.js";
const form = document.querySelector("#contact-form");
const notice = document.querySelector("#contact-notice");
form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true;
  button.textContent = "Envoi en cours…";
  const data = new FormData(form);
  const subject = String(data.get("Objet") || "").trim();
  const categories = {
    "Informations générales": "informations_generales",
    "Partenariat": "partenariats",
    "Demande commerciale": "relations_commerciales",
    "Relations institutionnelles": "relations_institutionnelles",
    "Autre demande": "autre"
  };
  const { error } = await supabase.from("messages_contact").insert({
    nom: String(data.get("Nom") || "").trim(),
    email: String(data.get("Email") || "").trim().toLowerCase(),
    categorie: categories[subject] || "autre",
    sujet: subject,
    message: String(data.get("Message") || "").trim()
  });
  if (error) {
    console.error(error);
    notice.textContent = "Le message n'a pas pu être envoyé. Réessayez plus tard.";
    notice.style.color = "#a02a2a";
  } else {
    form.reset();
    notice.textContent = "Merci. Votre message a bien été transmis à l'équipe ADDIBA.";
    notice.style.color = "#08734d";
  }
  button.disabled = false;
  button.textContent = "Envoyer un message";
});