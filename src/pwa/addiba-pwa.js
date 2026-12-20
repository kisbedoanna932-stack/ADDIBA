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
  // Le bouton flottant « Installer ADDIBA » est retiré à la demande.
  const createInstallButton = () => {
    document.querySelectorAll(".addiba-install, .zaamarket-install-button").forEach(button => button.remove());
  };

  window.addEventListener("appinstalled", () => {
    document.querySelector(".addiba-install")?.remove();
    document.querySelector(".zaamarket-install-button")?.remove();
  });
})();
