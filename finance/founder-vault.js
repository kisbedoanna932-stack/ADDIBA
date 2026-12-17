import { financeSupabase } from "./finance-client.js";

const gate = document.getElementById("vaultGate");
const gateMessage = document.getElementById("vaultGateMessage");
const content = document.getElementById("vaultContent");

function deny(message) {
  gate.hidden = false;
  content.hidden = true;
  gateMessage.textContent = message;
}

async function initialiseVault() {
  try {
    const { data: sessionData, error: sessionError } = await financeSupabase.auth.getUser();
    if (sessionError || !sessionData?.user) {
      deny("Connecte-toi avec ton compte ADDIBA. Aucune information du coffre n'est affichée sans session.");
      return;
    }

    const { data: isOwner, error: accessError } =
      await financeSupabase.rpc("addiba_founder_vault_is_owner");

    if (accessError) {
      deny("L'autorisation privée du coffre n'est pas encore installée ou vérifiable. Accès fermé par sécurité.");
      return;
    }

    if (isOwner !== true) {
      deny("Ce compte n'est pas encore désigné comme propriétaire unique du coffre. Aucun contenu privé n'est accessible.");
      return;
    }

    gate.hidden = true;
    content.hidden = false;
  } catch {
    deny("Vérification impossible. Le coffre reste verrouillé par sécurité.");
  }
}

initialiseVault();
