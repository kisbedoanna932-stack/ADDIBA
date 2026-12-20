(() => {
  const form = document.querySelector(".addiba-dashboard-search");
  const input = form?.querySelector('input[type="search"]');
  if (!form || !input || form.dataset.addibaSearchReady === "1") return;
  form.dataset.addibaSearchReady = "1";
  const endpoint = "https://qbbmjdaagsaffvowpbek.supabase.co/functions/v1/addiba-web-search";
  const panel = document.createElement("section");
  panel.className = "addiba-search-panel";
  panel.hidden = true;
  panel.setAttribute("aria-label", "Résultats de recherche ADDIBA");
  panel.setAttribute("aria-live", "polite");
  form.insertAdjacentElement("afterend", panel);

  const escapeHTML = (value) => String(value ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[c]);
  let domainItemsPromise;
  const localItems = async () => {
    const currentPage = [...document.querySelectorAll("a[href]")].map((a) => {
      const title = (a.innerText || a.getAttribute("aria-label") || "").trim().replace(/\\s+/g, " ");
      const url = a.getAttribute("href");
      const context = a.closest("article, .brand-card, .app-launch-card, .portal-card, section");
      const description = context?.querySelector("p, small")?.textContent?.trim() || "";
      return { title, url, description };
    }).filter((x) => x.title && x.url && !x.url.startsWith("#") && !/^javascript:/i.test(x.url));
    if (!domainItemsPromise) domainItemsPromise = fetch("./domaines.html")
      .then((response) => response.ok ? response.text() : "")
      .then((html) => {
        if (!html) return [];
        const doc = new DOMParser().parseFromString(html, "text/html");
        return [...doc.querySelectorAll(".grid .card")].map((card) => ({
          title: card.querySelector("h2")?.textContent?.trim() || "",
          description: card.querySelector("p")?.textContent?.trim() || "",
          url: card.querySelector("a[href]")?.getAttribute("href") || "./domaines.html"
        })).filter((item) => item.title);
      }).catch(() => []);
    const merged = [...currentPage, ...await domainItemsPromise];
    const seen = new Set();
    return merged.filter((item) => {
      const key = (item.title + "|" + item.url).toLocaleLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  };
  const localSearch = async (q) => {
    const words = q.toLocaleLowerCase().split(/\\s+/).filter(Boolean);
    const items = await localItems();
    return items.map((item) => {
      const hay = (item.title + " " + item.description + " " + item.url).toLocaleLowerCase();
      const score = words.reduce((n, word) => n + (hay.includes(word) ? 1 : 0), 0);
      return { ...item, score };
    }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 8);
  };
  const show = (html) => { panel.innerHTML = html; panel.hidden = !html; };
  const renderSuggestions = async (q, remote = []) => {
    const local = await localSearch(q);
    const all = [...local.map((x) => ({ label: x.title, url: x.url, kind: "ADDIBA" }))];
    for (const phrase of remote) if (!all.some((x) => x.label.toLowerCase() === phrase.toLowerCase())) all.push({ label: phrase, url: "", kind: "Web" });
    if (!all.length) { show('<p class="addiba-search-hint">Continue ta recherche…</p>'); return; }
    show('<div class="addiba-search-panel-title">Suggestions</div>' + all.slice(0, 7).map((x) =>
      '<button type="button" class="addiba-search-suggestion" data-query="' + escapeHTML(x.label) + '" data-url="' + escapeHTML(x.url) + '"><span aria-hidden="true">⌕</span><span>' + escapeHTML(x.label) + '</span><small>' + x.kind + '</small></button>'
    ).join(""));
  };
  let timer = 0;
  let requestId = 0;
  input.setAttribute("autocomplete", "off");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", "addiba-search-results");
  panel.id = "addiba-search-results";

  input.addEventListener("input", () => {
    const q = input.value.trim();
    clearTimeout(timer);
    if (q.length < 2) { show(""); input.setAttribute("aria-expanded", "false"); return; }
    renderSuggestions(q);
    input.setAttribute("aria-expanded", "true");
    const id = ++requestId;
    timer = window.setTimeout(async () => {
      try {
        const r = await fetch(endpoint + "?mode=suggest&q=" + encodeURIComponent(q));
        const data = await r.json();
        if (id === requestId && input.value.trim() === q) renderSuggestions(q, data.suggestions || []);
      } catch (_) { /* les suggestions ADDIBA restent disponibles */ }
    }, 280);
  });

  const renderResults = async (q) => {
    const local = await localSearch(q);
    show('<div class="addiba-search-panel-title addiba-web-title">Résultats sur Internet</div><p class="addiba-search-hint">Recherche sur le Web en cours…</p>');
    input.setAttribute("aria-expanded", "true");
    try {
      const r = await fetch(endpoint + "?mode=search&q=" + encodeURIComponent(q), { headers: { "Accept": "application/json" } });
      const data = await r.json();
      const web = Array.isArray(data.results) ? data.results : [];
      const webHTML = web.length ? web.map((x) => {
        let host = "Site Web";
        try { host = new URL(x.url).hostname; } catch (_) {}
        return '<a class="addiba-search-result" href="' + escapeHTML(x.url) + '" target="_blank" rel="noopener noreferrer"><strong>' + escapeHTML(x.title) + '</strong><span>' + escapeHTML(x.snippet || x.url) + '</span><small>' + escapeHTML(host) + '</small></a>';
      }).join("") : '<p class="addiba-search-hint">' + escapeHTML(data.error || "Aucun résultat Web reçu pour cette recherche.") + '</p>';
      show('<div class="addiba-search-panel-title addiba-web-title">Résultats sur Internet</div>' + webHTML +
        '<div class="addiba-search-panel-title">Dans ADDIBA</div>' +
        (local.length ? local.map((x) => '<a class="addiba-search-result" href="' + escapeHTML(x.url) + '"><strong>' + escapeHTML(x.title) + '</strong><span>' + escapeHTML(x.description || "Accéder à cette rubrique ADDIBA") + '</span><small>ADDIBA</small></a>').join("") : '<p class="addiba-search-hint">Aucun résultat interne correspondant.</p>'));
    } catch (_) {
      show('<div class="addiba-search-panel-title addiba-web-title">Résultats sur Internet</div><p class="addiba-search-hint">La connexion au moteur Web a échoué. Réessaie dans un instant.</p><div class="addiba-search-panel-title">Dans ADDIBA</div>' +
        (local.length ? local.map((x) => '<a class="addiba-search-result" href="' + escapeHTML(x.url) + '"><strong>' + escapeHTML(x.title) + '</strong><span>' + escapeHTML(x.description || "Accéder à cette rubrique ADDIBA") + '</span><small>ADDIBA</small></a>').join("") : '<p class="addiba-search-hint">Aucun résultat interne correspondant.</p>'));
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const q = input.value.trim();
    if (q.length < 2) { input.focus(); return; }
    clearTimeout(timer);
    renderResults(q);
  });
  panel.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-query]");
    if (!button) return;
    const q = button.dataset.query || "";
    const url = button.dataset.url || "";
    if (url) { window.location.href = url; return; }
    input.value = q;
    renderResults(q);
  });
  document.addEventListener("click", (event) => {
    if (!form.contains(event.target) && !panel.contains(event.target)) {
      show("");
      input.setAttribute("aria-expanded", "false");
    }
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") { show(""); input.setAttribute("aria-expanded", "false"); input.blur(); }
  });
})();