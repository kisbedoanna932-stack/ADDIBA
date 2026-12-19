(() => {
  const isNativeApp = Boolean(window.Capacitor?.isNativePlatform?.());
  if (!isNativeApp && "serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" })
        .then((registration) => {
          registration.update().catch(() => {});
          registration.addEventListener("updatefound", () => {
            const worker = registration.installing;
            worker?.addEventListener("statechange", () => {
              if (worker.state === "installed" && navigator.serviceWorker.controller) {
              }
            });
          });
        })
        .catch((error) => console.warn("ADDIBA : installation hors ligne indisponible.", error));
    });
  }

  let installPrompt = null;
  const currentPage = location.pathname.endsWith("/") ? "index.html" : (location.pathname.split("/").pop() || "index.html");
  const isAddibaHome = currentPage === "index.html";
  const createInstallButton = () => {
    // Installer ADDIBA est demandé uniquement sur la page d'accueil du groupe.
    if (!isAddibaHome) {
      document.querySelectorAll(".addiba-install, .zaamarket-install-button").forEach(button => button.remove());
      return;
    }
    document.body.classList.add("addiba-home-page");
    if (isNativeApp || !document.body || document.querySelector(".addiba-install")) return;
    const button = document.createElement("button");
    button.className = "addiba-install";
    button.type = "button";
    button.textContent = "Installer ADDIBA";
    button.setAttribute("aria-label", "Installer ADDIBA");
    // Bouton flottant commun : taille lisible et position fixe en bas à droite.
    const floatingStyle = {
      position: "fixed", right: "10px", bottom: window.matchMedia("(max-width: 760px)").matches ? "calc(68px + env(safe-area-inset-bottom, 0px))" : "14px", left: "auto", top: "auto",
      "z-index": "10020", display: "inline-flex", "align-items": "center",
      "justify-content": "center", width: "auto", "min-width": "0",
      height: "34px", "min-height": "34px", "max-width": "calc(100vw - 24px)",
      padding: "0 11px", "box-sizing": "border-box", "border-radius": "9px",
      border: "1px solid rgba(16,31,60,.10)", background: "#20bd83",
      color: "#101f3c", "font-size": "15px", "font-weight": "800",
      "line-height": "1.1", "white-space": "nowrap",
      "box-shadow": "0 4px 12px rgba(16,31,60,.18)"
    };
    Object.entries(floatingStyle).forEach(([property, value]) =>
      button.style.setProperty(property, value, "important")
    );
    button.addEventListener("click", async () => {
      if (installPrompt) {
        installPrompt.prompt();
        await installPrompt.userChoice;
        installPrompt = null;
        button.remove();
      } else {
        alert("Pour installer ADDIBA, ouvrez le menu ⋮ de votre navigateur puis choisissez « Installer l’application » ou « Ajouter à l’écran d’accueil ».");
      }
    });
    document.body.appendChild(button);
  };

  window.addEventListener("beforeinstallprompt", (event) => {
    if (isNativeApp) return;
    event.preventDefault();
    installPrompt = event;
    createInstallButton();
  });
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createInstallButton, { once: true });
  } else {
    createInstallButton();
  }

  window.addEventListener("appinstalled", () => {
    document.querySelector(".addiba-install")?.remove();
    document.querySelector(".zaamarket-install-button")?.remove();
  });
})();
