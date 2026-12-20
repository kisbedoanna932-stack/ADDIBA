import { supabase } from "./src/lib/supabase-client.js";

const form = document.querySelector("#chat-form");
const input = document.querySelector("#message");
const send = document.querySelector("#send");
const conversation = document.querySelector("#conversation");
const notice = document.querySelector("#notice");
const authHint = document.querySelector("#auth-hint");
const loginLink = document.querySelector("#login-link");
const suggestionButtons = document.querySelectorAll("[data-prompt]");
suggestionButtons.forEach((button) => button.addEventListener("click", () => {
  input.value = button.dataset.prompt || "";
  input.focus();
  input.dispatchEvent(new Event("input", { bubbles: true }));
}));

function addBubble(text, role = "assistant", extra = "") {
  const bubble = document.createElement("article");
  bubble.className = `bubble ${role} ${extra}`.trim();
  bubble.textContent = text;
  conversation.appendChild(bubble);
  conversation.scrollTop = conversation.scrollHeight;
  return bubble;
}

async function checkSession() {
  const { data, error } = await supabase.auth.getSession();
  const authenticated = !error && Boolean(data.session);
  form.querySelectorAll("textarea,button").forEach((el) => { el.disabled = !authenticated; });
  authHint.hidden = authenticated;
  loginLink.hidden = authenticated;
  return authenticated;
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const message = input.value.trim();
  if (!message || send.disabled) return;

  if (!(await checkSession())) {
    notice.textContent = "Connectez-vous à votre compte ADDIBA pour continuer.";
    return;
  }

  notice.textContent = "";
  addBubble(message, "user");
  input.value = "";
  send.disabled = true;
  input.disabled = true;
  const waiting = addBubble("···", "assistant", "typing");

  try {
    const history = [...conversation.querySelectorAll(".bubble")]
      .slice(0, -2)
      .filter((bubble) => !bubble.classList.contains("error") && !bubble.classList.contains("typing"))
      .slice(-10)
      .map((bubble) => ({
        role: bubble.classList.contains("user") ? "user" : "assistant",
        content: bubble.textContent.trim()
      }));
    const { data, error } = await supabase.functions.invoke("addiba-ai-assistant", {
      body: { message, history }
    });
    waiting.remove();
    if (error) {
      const details = typeof data?.error === "string" ? data.error : "Le service IA n’a pas pu répondre.";
      addBubble(details, "assistant", "error");
      notice.textContent = "Vérifiez votre connexion et réessayez. Si le problème persiste, le service doit être contrôlé.";
      return;
    }
    if (!data || typeof data.answer !== "string" || !data.answer.trim()) {
      addBubble("Je n’ai pas reçu de réponse exploitable.", "assistant", "error");
      return;
    }
    addBubble(data.answer.trim(), "assistant");
  } catch (_error) {
    waiting.remove();
    addBubble("Impossible de joindre le service IA pour le moment.", "assistant", "error");
    notice.textContent = "Réessayez dans quelques instants.";
  } finally {
    send.disabled = false;
    input.disabled = false;
    input.focus();
  }
});

checkSession().catch(() => {
  authHint.hidden = false;
  loginLink.hidden = false;
  notice.textContent = "Impossible de vérifier votre connexion. Actualisez la page puis réessayez.";
});