import { supabase } from "../../lib/supabase-client.js";

const form = document.querySelector("#alteva-request-form");
const feedback = document.querySelector("#request-feedback");

const showFeedback = (message, type) => {
  if (!feedback) return;
  feedback.textContent = message;
  feedback.className = `request-feedback show ${type}`;
};

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = form.querySelector('button[type="submit"]');
    const originalLabel = button.textContent;
    button.disabled = true;
    button.textContent = "Envoi en cours…";
    feedback?.classList.remove("show");

    try {
      const values = new FormData(form);
      const payload = {
        nom_complet: String(values.get("nom_complet") || "").trim(),
        email: String(values.get("email") || "").trim().toLowerCase(),
        telephone: String(values.get("telephone") || "").trim() || null,
        organisation: String(values.get("organisation") || "").trim() || null,
        pays: String(values.get("pays") || "").trim(),
        domaine: String(values.get("domaine") || ""),
        type_demande: String(values.get("type_demande") || "devis"),
        urgence: String(values.get("urgence") || "normale"),
        description: String(values.get("description") || "").trim()
      };

      if (payload.nom_complet.length < 2 || payload.email.length < 5 ||
          payload.description.length < 10 || !payload.pays || !payload.domaine) {
        throw new Error("Veuillez vérifier les champs obligatoires et la description (10 caractères minimum).");
      }

      // Associe la demande à un compte uniquement si une session valide existe.
      const { data: authData, error: authError } = await supabase.auth.getUser();
      if (authError && authError.name !== "AuthSessionMissingError") throw authError;

      const { data: reference, error } = await supabase.rpc("creer_demande_alteva", {
        p_nom_complet: payload.nom_complet,
        p_email: payload.email,
        p_telephone: payload.telephone,
        p_organisation: payload.organisation,
        p_pays: payload.pays,
        p_domaine: payload.domaine,
        p_type_demande: payload.type_demande,
        p_description: payload.description,
        p_urgence: payload.urgence
      });

      if (error) throw error;

      form.reset();
      const country = form.querySelector('[name="pays"]');
      if (country) country.value = "Burkina Faso";
      showFeedback(`Votre demande a bien été enregistrée. Votre référence est ${reference}. Conservez-la pour vos échanges avec ALTEVA.`, "success");
    } catch (error) {
      console.error("Envoi de demande ALTEVA impossible", error);
      const message = error?.message || "";
      if (message.toLowerCase().includes("fetch")) {
        showFeedback("Connexion impossible pour le moment. Vérifiez votre connexion Internet puis réessayez.", "error");
      } else if (message.includes("row-level security") || message.includes("permission denied")) {
        showFeedback("L'envoi n'est pas autorisé par la configuration de sécurité. Contactez l'administration ADDIBA.", "error");
      } else if (message.length < 180 && message) {
        showFeedback(message, "error");
      } else {
        showFeedback("Votre demande n'a pas pu être envoyée. Réessayez dans quelques instants.", "error");
      }
    } finally {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  });
}
