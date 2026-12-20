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
    const currentPage = [...document.querySelectorAll(".addiba-phone-dashboard a[href], .addiba-home-page main a[href]")].map((a) => {
      const title = (a.querySelector("strong, b, h2, h3")?.textContent || a.getAttribute("aria-label") || a.innerText || "").trim().replace(/\s+/g, " ");
      const url = a.getAttribute("href");
      const description = (a.querySelector("small")?.textContent || a.querySelector("p")?.textContent || "").trim().replace(/\s+/g, " ");
      return { title, url, description };
    }).filter((x) => x.title && x.url && !x.url.startsWith("#") && !/^javascript:/i.test(x.url));
    if (!domainItemsPromise) domainItemsPromise = fetch("./domaines.html")
      .then((response) => response.ok ? response.text() : "")
      .then((html) => {
        if (!html) return [];
        const doc = new DOMParser().parseFromString(html, "text/html");
        return [...doc.querySelectorAll(".grid .card")].map((card) => {
          const link = card.querySelector("a[href]");
          return {
            title: card.querySelector("h2, h3")?.textContent?.trim() || "",
            description: [
              card.querySelector("p")?.textContent?.trim() || "",
              card.querySelector(".status")?.textContent?.trim() || "",
              link?.textContent?.trim() || ""
            ].filter(Boolean).join(" "),
            url: link?.getAttribute("href") || "./domaines.html"
          };
        }).filter((item) => item.title);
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
  const normalizeText = (value) => String(value || "")
    .toLocaleLowerCase("fr")
    .normalize("NFD")
    .replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

  const localSearch = async (q) => {
    const stopWords = new Set(["de","du","des","la","le","les","un","une","et","a","au","aux","pour","en","sur","dans","avec","the","of","to","d","l"]);
    const normalizedQuery = normalizeText(q);
    const words = normalizedQuery.split(/\\s+/).filter((word) => word.length > 1 && !stopWords.has(word));
    if (!words.length) return [];
    const items = await localItems();
    const aliases = {
      transport: ["mobilite", "deplacement", "bus", "taxi", "moto", "logistique", "turinex", "sotraco"],
      mobilite: ["transport", "bus", "taxi", "moto", "turinex"],
      taxi: ["transport", "mobilite", "turinex"],
      bus: ["transport", "mobilite", "sotraco"],
      livraison: ["transport", "logistique", "turinex"],
      logistique: ["transport", "livraison", "turinex"],
      commerce: ["marketplace", "vente", "zaamarket", "boutique"],
      vente: ["commerce", "marketplace", "zaamarket"],
      paiement: ["finance", "portefeuille", "transaction"],
      banque: ["finance", "paiement", "portefeuille"],
      entreprise: ["administration", "rh", "inscription", "equipe"],
      securite: ["cybersecurite", "protection", "audit"],
      ia: ["intelligence artificielle", "laboratoire", "assistant"],
      education: ["formation", "apprentissage", "cours"]
    };
    const expandedWords = [...new Set(words.flatMap((word) => [word, ...(aliases[word] || []).map(normalizeText)]))];
    return items.map((item) => {
      const title = normalizeText(item.title);
      const hay = normalizeText([item.title, item.description, item.url].join(" "));
      const matched = words.filter((word) => hay.includes(word)).length;
      const aliasMatched = expandedWords.filter((word) => !words.includes(word) && word.length > 1 && hay.includes(word)).length;
      const exactPhrase = normalizedQuery.length > 3 && hay.includes(normalizedQuery);
      const titleMatched = words.filter((word) => title.includes(word)).length;
      const score = matched * 5 + aliasMatched * 2 + titleMatched * 3 + (exactPhrase ? 8 : 0);
      return { ...item, score, matched, aliasMatched, exactPhrase };
    }).filter((item) => item.matched > 0 || item.aliasMatched > 0)
      .sort((a, b) => b.score - a.score || b.matched - a.matched)
      .slice(0, 6);
  };
  const show = (html) => { panel.innerHTML = html; panel.hidden = !html; };
  let timer = 0;
  let requestId = 0;
  input.setAttribute("autocomplete", "off");
  input.setAttribute("enterkeyhint", "search");
  input.setAttribute("inputmode", "search");
  input.setAttribute("autocapitalize", "off");
  input.setAttribute("aria-expanded", "false");
  input.setAttribute("aria-controls", "addiba-search-results");
  panel.id = "addiba-search-results";

  const localHTML = (local) => local.length ? local.map((x) =>
    '<a class="addiba-search-result" href="' + escapeHTML(x.url) + '"><strong>' + escapeHTML(x.title) + '</strong><span>' + escapeHTML(x.description || "Accéder à cette rubrique ADDIBA") + '</span><small>ADDIBA</small></a>'
  ).join("") : '<p class="addiba-search-hint">Aucune rubrique ADDIBA ne correspond directement à ces mots-clés.</p>';

  const renderResults = async (q, id = ++requestId) => {
    show('<div class="addiba-search-panel-title addiba-web-title">Résultats sur Internet</div><p class="addiba-search-hint">Recherche sur le Web en cours pour « ' + escapeHTML(q) + ' »…</p>');
    input.setAttribute("aria-expanded", "true");
    const local = await localSearch(q);
    if (id !== requestId || input.value.trim() !== q) return;
    try {
      const response = await fetch(endpoint + "?mode=search&q=" + encodeURIComponent(q), { headers: { "Accept": "application/json" } });
      const data = await response.json();
      if (id !== requestId || input.value.trim() !== q) return;
      const web = Array.isArray(data.results) ? data.results : [];
      const source = data.source ? " · " + escapeHTML(data.source) : "";
      const webHTML = web.length ? web.map((x) => {
        let host = "Site Web";
        try { host = new URL(x.url).hostname.replace(/^www\./, ""); } catch (_) {}
        let date = "";
        if (x.date) {
          const parsedDate = new Date(x.date);
          const displayDate = Number.isNaN(parsedDate.getTime()) ? x.date : parsedDate.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
          date = '<small class="addiba-result-date">' + escapeHTML(displayDate) + '</small>';
        }
        const publisher = x.source ? escapeHTML(x.source) : escapeHTML(host);
        const cleanSnippet = (value) => {
          let text = String(value || "")
            .replace(/<[^>]*>/g, " ")
            .replace(/&nbsp;|&#160;/gi, " ")
            .replace(/&amp;/gi, "&").replace(/&quot;/gi, '"')
            .replace(/&#39;|&apos;/gi, "'").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">");
          const title = String(x.title || "").trim();
          const titleStart = title.slice(0, Math.min(36, title.length)).toLocaleLowerCase("fr");
          if (titleStart.length > 12 && text.trimStart().toLocaleLowerCase("fr").startsWith(titleStart)) {
            const headingAt = text.indexOf("##");
            text = headingAt >= 0 ? text.slice(headingAt + 2) : text.slice(title.length);
          }
          text = text
            .replace(/#{1,6}\s*/g, "")
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .replace(/__(.*?)__/g, "$1")
            .replace(/\*(.*?)\*/g, "$1")
            .replace(/_(.*?)_/g, "$1")
            .replace(/!?\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/(?:^|\s)(?:[-*+•]|\d+[.)])\s+/g, " ")
            .replace(/[>#|]+/g, " ")
            .replace(/\s+/g, " ").trim();
          return text.length > 155 ? text.slice(0, 152).replace(/\s+\S*$/, "") + "…" : text;
        };
        const shortSnippet = cleanSnippet(x.snippet);
        const snippet = shortSnippet ? '<span>' + escapeHTML(shortSnippet) + '</span>' : "";
        return '<a class="addiba-search-result addiba-web-result" href="' + escapeHTML(x.url) + '" target="_blank" rel="noopener noreferrer"><strong>' + escapeHTML(x.title) + '</strong>' + snippet + '<small>' + publisher + date + '</small></a>';
      }).join("") : '<p class="addiba-search-hint">' + escapeHTML(data.error || "Aucun résultat Web reçu pour cette recherche.") + '</p>';
      show('<div class="addiba-search-panel-title addiba-web-title">Résultats sur Internet <span class="addiba-search-count">' + web.length + '</span>' + source + '</div>' + webHTML +
        '<div class="addiba-search-panel-title">Dans ADDIBA · rubriques et services associés</div>' + localHTML(local));
    } catch (_) {
      if (id !== requestId) return;
      show('<div class="addiba-search-panel-title addiba-web-title">Résultats sur Internet</div><p class="addiba-search-hint">La connexion au moteur Web a échoué. Réessaie dans un instant.</p><div class="addiba-search-panel-title">Dans ADDIBA</div>' + localHTML(local));
    }
  };

  input.addEventListener("input", () => {
    const q = input.value.trim();
    clearTimeout(timer);
    const id = ++requestId;
    if (q.length < 2) {
      show("");
      input.setAttribute("aria-expanded", "false");
      return;
    }
    show('<div class="addiba-search-panel-title addiba-web-title">Recherche sur Internet</div><p class="addiba-search-hint">Recherche en cours pour « ' + escapeHTML(q) + ' »…</p>');
    input.setAttribute("aria-expanded", "true");
    timer = window.setTimeout(() => {
      if (id === requestId && input.value.trim() === q) renderResults(q, id);
    }, 700);
  });

  let lastSubmitValue = "";
  let lastSubmitAt = 0;
  const submitSearch = (event) => {
    if (event) event.preventDefault();
    const q = input.value.trim();
    if (q.length < 2) { input.focus(); return; }
    const now = Date.now();
    if (q === lastSubmitValue && now - lastSubmitAt < 650) return;
    lastSubmitValue = q;
    lastSubmitAt = now;
    clearTimeout(timer);
    renderResults(q, ++requestId);
  };
  input.addEventListener("keydown", (event) => {
    if ((event.key === "Enter" || event.keyCode === 13) && !event.isComposing && !event.shiftKey) {
      event.preventDefault();
      submitSearch(event);
    }
  });
  input.addEventListener("keyup", (event) => {
    if ((event.key === "Enter" || event.keyCode === 13) && !event.isComposing && !event.shiftKey) {
      event.preventDefault();
      submitSearch(event);
    }
  });
  input.addEventListener("search", submitSearch);
  form.addEventListener("submit", submitSearch);
  panel.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-query]");
    if (!button) return;
    const q = button.dataset.query || "";
    const url = button.dataset.url || "";
    if (url) { window.location.href = url; return; }
    input.value = q;
    renderResults(q, ++requestId);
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