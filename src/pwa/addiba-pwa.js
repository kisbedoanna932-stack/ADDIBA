(() => {
  const isNativeApp = Boolean(window.Capacitor?.isNativePlatform?.());
  if (!isNativeApp && "serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" })
        .then((registration) => registration.update().catch(() => {}))
        .catch((error) => console.warn("ADDIBA : installation hors ligne indisponible.", error));
    });
  }

  let installPrompt = null;
  const currentPage = location.pathname.endsWith("/") ? "index.html" : (location.pathname.split("/").pop() || "index.html");
  const isAddibaHome = currentPage === "index.html";

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
  });

  const createInstallButton = () => {
    if (!isAddibaHome || document.querySelector(".addiba-install-inline")) return;
    const assistant = document.querySelector(".addiba-phone-assistant");
    if (!assistant) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "addiba-install-inline";
    button.textContent = "Installer ADDIBA";
    button.addEventListener("click", async () => {
      if (!installPrompt) {
        alert("Pour installer ADDIBA, ouvrez le menu de votre navigateur puis choisissez « Ajouter à l’écran d’accueil » ou « Installer l’application ».");
        return;
      }
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
    });
    assistant.insertAdjacentElement("afterend", button);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createInstallButton, { once: true });
  } else {
    createInstallButton();
  }

  window.addEventListener("appinstalled", () => {
    document.querySelector(".addiba-install-inline")?.remove();
  });
})();
