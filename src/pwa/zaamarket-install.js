(() => {
  "use strict";
  let installPrompt = null;
  const createButton = () => {
    if (!document.body.classList.contains("zaamarket-page")) return;
    if (document.querySelector(".zaamarket-install-button")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zaamarket-install-button";
    button.textContent = "Installer ADDIBA";
    button.setAttribute("aria-label", "Installer ADDIBA");
    button.addEventListener("click", async () => {
      if (installPrompt) {
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        return;
      }
      alert("Pour installer ADDIBA, ouvrez le menu ⋮ de votre navigateur puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
    });
    document.body.appendChild(button);
  };
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    installPrompt = event;
    createButton();
  });
  window.addEventListener("appinstalled", () => {
    document.querySelector(".zaamarket-install-button")?.remove();
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", createButton, { once: true });
  else createButton();
})();