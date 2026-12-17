(() => {
  const bannerId = "addiba-finance-connectivity";
  let hideTimer;
  const announce = () => {
    let banner = document.getElementById(bannerId);
    if (!banner) {
      banner = document.createElement("div");
      banner.id = bannerId;
      banner.setAttribute("role", "status");
      banner.setAttribute("aria-live", "polite");
      Object.assign(banner.style, {
        position: "fixed", top: "0", left: "0", right: "0", zIndex: "2147483000",
        padding: "12px 16px", textAlign: "center", font: "600 13px/1.45 Arial,sans-serif",
        boxShadow: "0 3px 14px rgba(16,31,60,.16)", display: "none"
      });
      document.body.appendChild(banner);
    }
    clearTimeout(hideTimer);
    if (!navigator.onLine) {
      banner.textContent = "Hors connexion : seules les pages et informations publiques déjà enregistrées sont consultables. Connexion, synchronisation, assistant IA et paiements indisponibles. Aucun paiement n’est exécuté hors ligne.";
      banner.style.background = "#fff3cd";
      banner.style.color = "#664d03";
      banner.style.display = "block";
      return;
    }
    banner.textContent = "Connexion Internet rétablie. Actualisez les informations de votre espace.";
    banner.style.background = "#e8f8f1";
    banner.style.color = "#075b40";
    banner.style.display = "block";
    hideTimer = setTimeout(() => { banner.style.display = "none"; }, 4500);
  };
  window.addEventListener("online", announce);
  window.addEventListener("offline", announce);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", announce, { once: true });
  else announce();
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { scope: "./", updateViaCache: "none" })
        .then(registration => registration.update().catch(() => {}))
        .catch(error => console.warn("ADDIBA FINANCE : mode hors connexion indisponible.", error));
    }, { once: true });
  }
})();
