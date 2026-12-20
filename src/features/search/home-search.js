(() => {
  "use strict";
  const form = document.querySelector(".addiba-dashboard-search");
  if (!form) return;
  const input = form.querySelector('input[type="search"]');
  if (!input) return;
  const endpoint = "https://qbbmjdaagsaffvowpbek.supabase.co/functions/v1/addiba-web-search";
  const welcome = form.closest(".addiba-phone-welcome");
  if (!welcome) return;

  const panel = document.createElement("div");
  panel.className = "addiba-live-search";
  panel.id = "addiba-live-search";
  panel.hidden = true;
  panel.setAttribute("role", "region");
  panel.setAttribute("aria-label", "Suggestions de recherche Web");
  welcome.appendChild(panel);
  input.setAttribute("aria-controls", panel.id);
  input.setAttribute("aria-expanded", "false");

  let timer = 0;
  let controller = null;
  let lastQuery = "";
  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const hostOf = (value) => { try { return new URL(value).hostname.replace(/^www\./, ""); } catch { return ""; } };
  const hide = () => { panel.hidden = true; input.setAttribute("aria-expanded", "false"); };

  function render(items, query) {
    panel.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "addiba-live-empty";
      empty.textContent = "Aucun résultat instantané. Appuyez sur Entrée pour relancer la recherche.";
      panel.appendChild(empty);
    } else {
      items.slice(0, 4).forEach(item => {
        const a = document.createElement("a");
        a.className = "addiba-live-result";
        a.href = item.url;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        const title = document.createElement("strong");
        title.textContent = item.title || item.url;
        const domain = document.createElement("small");
        domain.textContent = hostOf(item.url);
        const snippet = document.createElement("span");
        snippet.textContent = item.snippet || "Consulter cette page Web.";
        a.append(title, domain, snippet);
        panel.appendChild(a);
      });
    }
    const more = document.createElement("a");
    more.className = "addiba-live-more";
    more.href = "./recherche.html?q=" + encodeURIComponent(query);
    more.textContent = "Voir tous les résultats pour « " + query + " » →";
    panel.appendChild(more);
    panel.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }

  input.addEventListener("input", () => {
    const query = input.value.trim();
    window.clearTimeout(timer);
    if (controller) controller.abort();
    if (query.length < 2) { hide(); return; }
    timer = window.setTimeout(async () => {
      if (query === lastQuery) return;
      lastQuery = query;
      controller = new AbortController();
      panel.hidden = false;
      panel.textContent = "Recherche sur le Web…";
      input.setAttribute("aria-expanded", "true");
      try {
        const response = await fetch(endpoint + "?q=" + encodeURIComponent(query), {
          headers: { "Accept": "application/json" },
          signal: controller.signal
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Recherche indisponible.");
        if (input.value.trim() === query) render(Array.isArray(data.results) ? data.results : [], query);
      } catch (error) {
        if (error.name === "AbortError") return;
        if (input.value.trim() === query) {
          panel.textContent = "Suggestions momentanément indisponibles. Appuyez sur Entrée pour ouvrir la recherche.";
          panel.hidden = false;
        }
      }
    }, 650);
  });

  form.addEventListener("submit", event => {
    const query = input.value.trim();
    if (query.length < 2) { event.preventDefault(); input.focus(); return; }
    event.preventDefault();
    window.location.href = "./recherche.html?q=" + encodeURIComponent(query);
  });
  document.addEventListener("click", event => {
    if (!welcome.contains(event.target)) hide();
  });
  input.addEventListener("keydown", event => {
    if (event.key === "Escape") hide();
  });
})();