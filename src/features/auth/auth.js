import { supabase } from "../../lib/supabase-client.js";

const $ = (selector) => document.querySelector(selector);
const notice = $("#notice");
const showNotice = (message, type = "error") => {
  if (!notice) return;
  notice.textContent = message;
  notice.className = `notice show ${type}`;
};
const setBusy = (button, busy, label) => {
  button.disabled = busy;
  button.textContent = busy ? "Veuillez patienter…" : label;
};
const friendlyError = (error) => {
  const message = String(error?.message || "").toLowerCase();
  if (message.includes("invalid login credentials")) return "Adresse e-mail ou mot de passe incorrect.";
  if (message.includes("email not confirmed")) return "Confirmez votre adresse e-mail avant de vous connecter.";
  if (message.includes("password")) return "Le mot de passe doit respecter les exigences de Supabase.";
  return "L'opération n'a pas abouti. Vérifiez les informations puis réessayez.";
};

async function getAccountState(userId) {
  const { data: profile, error: profileError } = await supabase
    .from("profils").select("id,nom_complet,role").eq("id", userId).maybeSingle();
  if (profileError) throw profileError;
  if (!profile) return { kind: "profile_missing" };

  if (profile.role === "fondateur") return { kind: "founder", profile };

  const { data: company, error: companyError } = await supabase
    .from("entreprises").select("id,nom,statut")
    .eq("created_by", userId).maybeSingle();
  if (companyError) throw companyError;

  if (company) return { kind: company.statut === "approuvee" ? "company_approved" : "company_pending", profile, company };
  return { kind: "no_company", profile };
}

const registerForm = $("#register-form");
if (registerForm) {
  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = registerForm.querySelector("button[type=submit]");
    setBusy(button, true, "Créer ma demande");
    notice?.classList.remove("show");

    const form = new FormData(registerForm);
    const email = String(form.get("email") || "").trim().toLowerCase();
    const password = String(form.get("password") || "");
    const nomResponsable = String(form.get("nomResponsable") || "").trim();
    const nom = String(form.get("nom") || "").trim();
    const pays = String(form.get("pays") || "Burkina Faso").trim();
    const secteur = String(form.get("secteur") || "").trim();
    const telephone = String(form.get("telephone") || "").trim();

    if (password.length < 8) {
      showNotice("Choisissez un mot de passe d'au moins 8 caractères.");
      setBusy(button, false, "Créer ma demande");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: new URL("demande-attente.html", window.location.href).href,
        data: { nomResponsable, nom, pays, secteur, telephone, emailEntreprise: email }
      }
    });

    if (error) {
      showNotice(friendlyError(error));
      setBusy(button, false, "Créer ma demande");
      return;
    }

    // Le trigger creer_profil_et_entreprise() crée déjà profil, entreprise et propriétaire.
    // Ne pas réinsérer ces lignes depuis le navigateur.
    if (data.session) {
      window.location.href = "demande-attente.html";
      return;
    }

    showNotice("Votre compte a été créé. Consultez votre boîte e-mail pour confirmer l'adresse. Ensuite, connectez-vous pour suivre la demande.", "success");
    registerForm.reset();
    setBusy(button, false, "Créer ma demande");
  });
}

const loginForm = $("#login-form");
if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const button = loginForm.querySelector("button[type=submit]");
    setBusy(button, true, "Se connecter");
    notice?.classList.remove("show");

    const form = new FormData(loginForm);
    const { data, error } = await supabase.auth.signInWithPassword({
      email: String(form.get("email") || "").trim().toLowerCase(),
      password: String(form.get("password") || "")
    });
    if (error) {
      showNotice(friendlyError(error));
      setBusy(button, false, "Se connecter");
      return;
    }

    try {
      const state = await getAccountState(data.user.id);
      if (state.kind === "company_pending") window.location.href = "demande-attente.html";
      else if (state.kind === "founder") showNotice("Connexion réussie. L'espace fondateur sera raccordé dans la prochaine étape.", "success");
      else if (state.kind === "company_approved") showNotice("Entreprise approuvée. L'espace professionnel sera raccordé dans la prochaine étape.", "success");
      else if (state.kind === "no_company") showNotice("Compte connecté. Aucun dossier entreprise n'est associé à ce compte.", "success");
      else showNotice("Compte connecté, mais le profil n'est pas encore disponible. Contactez l'administration ADDIBA.");
    } catch (lookupError) {
      console.error("Erreur de lecture du profil ADDIBA", lookupError);
      showNotice("Connexion établie, mais impossible de vérifier les autorisations. Réessayez plus tard.");
    }
    setBusy(button, false, "Se connecter");
  });
}

const waitingStatus = $("#waiting-status");
if (waitingStatus) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    waitingStatus.textContent = "Connectez-vous pour consulter l'état de votre demande.";
  } else {
    try {
      const state = await getAccountState(user.id);
      if (state.kind === "company_pending") {
        waitingStatus.textContent = `Votre demande pour « ${state.company.nom} » est enregistrée et en attente de validation par ADDIBA.`;
      } else if (state.kind === "company_approved") {
        waitingStatus.textContent = `L'entreprise « ${state.company.nom} » est approuvée. L'accès professionnel sera activé dans l'espace dédié.`;
      } else if (state.kind === "founder") {
        waitingStatus.textContent = "Vous êtes connecté en tant que fondateur ADDIBA.";
      } else {
        waitingStatus.textContent = "Aucune demande d'entreprise en attente n'a été trouvée pour ce compte.";
      }
    } catch (error) {
      console.error("Erreur de vérification de la demande", error);
      waitingStatus.textContent = "Impossible de vérifier votre demande pour le moment. Réessayez plus tard.";
    }
  }
}

const logoutButton = $("#logout-button");
logoutButton?.addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) showNotice("La déconnexion a échoué. Réessayez.");
  else window.location.href = "connexion.html";
});
