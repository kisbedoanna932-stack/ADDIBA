(() => {
  const announce = (message, offline = false) => {
    let node = document.querySelector(".addiba-connectivity");
    if (!node) {
      node = document.createElement("div");
      node.className = "addiba-connectivity";
      node.setAttribute("role", "status");
      node.setAttribute("aria-live", "polite");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.toggle("is-offline", offline);
    node.classList.add("is-visible");
    clearTimeout(node._hideTimer);
    if (!offline) node._hideTimer = setTimeout(() => node.classList.remove("is-visible"), 3200);
  };

  const updateConnection = () => {
    if (navigator.onLine) announce("Connexion rétablie. Les données peuvent être actualisées.");
    else announce("Mode hors connexion : les pages enregistrées restent consultables. Les données privées ne sont pas stockées hors ligne.", true);
  };

  window.addEventListener("online", updateConnection);
  window.addEventListener("offline", updateConnection);

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" })
        .then((registration) => {
          registration.update().catch(() => {});
          registration.addEventListener("updatefound", () => {
            const worker = registration.installing;
            worker?.addEventListener("statechange", () => {
              if (worker.state === "installed" && navigator.serviceWorker.controller) {
                announce("Une mise à jour ADDIBA est prête. Rechargez la page pour l’utiliser.");
              }
            });
          });
        })
        .catch((error) => console.warn("ADDIBA : installation hors ligne indisponible.", error));
    });
  }

  let installPrompt = null;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    const currentPage = location.pathname.split("/").pop() || "";
    const isZaamarket = currentPage === "zaamarket.html" || currentPage.startsWith("zaamarket-");
    const buttonClass = isZaamarket ? "zaamarket-install-button" : "addiba-install";
    if (document.querySelector("." + buttonClass)) return;
    const button = document.createElement("button");
    button.className = buttonClass;
    button.type = "button";
    button.textContent = "Installer ADDIBA";
    button.setAttribute("aria-label", "Installer ADDIBA");
    button.addEventListener("click", async () => {
      if (!installPrompt) return;
      installPrompt.prompt();
      await installPrompt.userChoice;
      installPrompt = null;
      button.remove();
    });
    document.body.appendChild(button);
  });

  window.addEventListener("appinstalled", () => {
    document.querySelector(".addiba-install")?.remove();
    document.querySelector(".zaamarket-install-button")?.remove();
    announce("ADDIBA est installée sur cet appareil.");
  });
})();
