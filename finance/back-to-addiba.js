(() => {
  if (document.getElementById("addiba-return-link")) return;
  const link = document.createElement("a");
  link.id = "addiba-return-link";
  link.href = "../index.html";
  link.textContent = "← Retour à ADDIBA";
  link.setAttribute("aria-label", "Revenir à l'accueil principal ADDIBA");
  link.setAttribute("title", "Revenir à ADDIBA");
  Object.assign(link.style, {
    position: "fixed",
    left: "max(14px, env(safe-area-inset-left))",
    bottom: "calc(14px + env(safe-area-inset-bottom))",
    zIndex: "10000",
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "46px",
    padding: "0 17px",
    borderRadius: "999px",
    background: "#101f3c",
    color: "#ffffff",
    border: "2px solid #20bd83",
    boxShadow: "0 8px 24px rgba(8,23,47,.28)",
    font: "800 14px/1 Inter, Arial, sans-serif",
    textDecoration: "none",
    letterSpacing: ".1px",
    WebkitTapHighlightColor: "transparent"
  });
  document.body.append(link);
})();