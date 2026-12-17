(() => {
  const header = document.querySelector("header");
  if (!header || document.getElementById("addiba-return-link")) return;

  let nav = header.querySelector("nav");
  if (!nav) {
    nav = document.createElement("nav");
    nav.setAttribute("aria-label", "Navigation principale");
    Object.assign(nav.style, {
      display: "flex",
      alignItems: "center",
      justifyContent: "flex-end",
      flexWrap: "wrap",
      gap: "12px",
      marginLeft: "auto"
    });
    header.append(nav);
  }

  const link = document.createElement("a");
  link.id = "addiba-return-link";
  link.href = "../index.html";
  link.textContent = "← Retour à ADDIBA";
  link.setAttribute("aria-label", "Revenir à l'accueil principal ADDIBA");
  link.setAttribute("title", "Revenir à ADDIBA");
  Object.assign(link.style, {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "38px",
    padding: "7px 12px",
    borderRadius: "8px",
    background: "#20bd83",
    color: "#08213a",
    border: "1px solid #20bd83",
    font: "800 12px/1.2 Inter, Arial, sans-serif",
    textDecoration: "none",
    whiteSpace: "nowrap",
    WebkitTapHighlightColor: "transparent"
  });
  nav.append(link);
})();