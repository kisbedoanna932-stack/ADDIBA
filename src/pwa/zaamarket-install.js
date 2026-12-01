(() => {
  "use strict";
  let deferredPrompt = null;
  const addButton = () => {
    if (!document.body.classList.contains("zaamarket-page")) return;
    const header = document.querySelector("body.zaamarket-page .zaamarket-header-inner");
    if (!header || document.querySelector(".zaamarket-install-button")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zaamarket-install-button";
    button.textContent = "Installer ADDIBA";
    button.setAttribute("aria-label", "Installer ADDIBA sur cet appareil");
    button.addEventListener("click", async () => {
      if (!deferredPrompt) {
        alert("Pour installer ADDIBA, ouvrez le menu ⋮ de votre navigateur puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
        return;
      }
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    });
    const toggle = header.querySelector(".market-menu-toggle");
    if (toggle) toggle.insertAdjacentElement("afterend", button);
    else header.appendChild(button);
  };
  window.addEventListener("beforeinstallprompt", event => {
    event.preventDefault();
    deferredPrompt = event;
    addButton();
  });
  window.addEventListener("appinstalled", () => {
    document.querySelector(".zaamarket-install-button")?.remove();
  });
  const init = () => {
    addButton();
    const observer = new MutationObserver(addButton);
    observer.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => observer.disconnect(), 5000);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init, { once: true });
  else init();
})();