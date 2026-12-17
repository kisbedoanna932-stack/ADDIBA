(() => {
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" })
        .then(registration => registration.update().catch(() => {}))
        .catch(error => console.warn("ADDIBA FINANCE : mode hors connexion indisponible.", error));
    }, { once: true });
  }
})();
