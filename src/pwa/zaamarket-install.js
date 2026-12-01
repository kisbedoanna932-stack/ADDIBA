(() => {
  "use strict";
  let deferredPrompt = null;
  const addButton = () => {
    if (!document.body.classList.contains("zaamarket-page")) return;
    if (document.querySelector(".zaamarket-install-button")) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "zaamarket-install-button";
    button.textContent = "Installer ADDIBA";
    button.setAttribute("aria-label", "Installer ADDIBA sur cet appareil");
    Object.assign(button.style, {
      position: "fixed",
      right: "14px",
      bottom: "14px",
      top: "auto",
      left: "auto",
      zIndex: "10020",
      display: "inline-flex",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "42px",
      width: "auto",
      margin: "0",
      padding: "0 14px",
      border: "1px solid #20bd83",
      borderRadius: "9px",
      background: "#20bd83",
      color: "#101f3c",
      font: "800 13px/1.2 Inter,system-ui,sans-serif",
      whiteSpace: "nowrap",
      boxShadow: "0 4px 14px rgba(16,31,60,.18)",
      cursor: "pointer"
    });
    button.addEventListener("click", async () => {
      if (!deferredPrompt) {
        alert("Pour installer ADDIBA, ouvrez le menu ⋮ de votre navigateur puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
        return;
      }
      deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
    });
    document.body.appendChild(button);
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