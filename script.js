(() => {
  const apps = window.ONEHUB_APPS || [];
  const $ = (id) => document.getElementById(id);
  const categories = ["All","Social","Video","Music","Shopping","AI Tools","Design","Productivity","Education","Travel","Food","Work"];
  const categoryIcons = {"All":"✦","Social":"◎","Video":"▶","Music":"♫","Shopping":"◇","AI Tools":"✧","Design":"◈","Productivity":"▤","Education":"⌂","Travel":"⌖","Food":"♨","Work":"▣"};
  let activeCategory = "All";
  let searchTerm = "";
  let favorites = readStore("onehub-favorites", []);
  let recent = readStore("onehub-recent", []);
  let favoritesMode = false;
  let toastTimer;

  function readStore(key, fallback) {
    try { const value = JSON.parse(localStorage.getItem(key)); return Array.isArray(value) ? value : fallback; }
    catch { return fallback; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { showToast("Your browser could not save this on this device."); }
  }
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  }
  function showToast(message) {
    const toast = $("toast"); toast.textContent = message; toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }
  function renderCategories() {
    $("categoryList").innerHTML = categories.map(cat => `
      <button class="category-button ${activeCategory === cat ? "selected" : ""}" data-category="${escapeHTML(cat)}">
        <span class="category-icon">${categoryIcons[cat] || "✦"}</span><span>${escapeHTML(cat === "All" ? "All apps" : cat)}</span>
      </button>`).join("");
  }
  function card(app) {
    const saved = favorites.includes(app.id);
    return `<article class="app-card">
      <div class="card-top">
        <div class="app-logo" style="background:${escapeHTML(app.color)}">${escapeHTML(app.initials)}</div>
        <button class="fav-button ${saved ? "saved" : ""}" data-favorite="${escapeHTML(app.id)}" aria-label="${saved ? "Remove from" : "Add to"} favourites" title="${saved ? "Remove favourite" : "Add favourite"}">${saved ? "★" : "☆"}</button>
      </div>
      <h3>${escapeHTML(app.name)}</h3>
      <p>${escapeHTML(app.description)}</p>
      <div class="card-bottom"><span class="app-category">${escapeHTML(app.category)}</span><a class="open-link" href="${escapeHTML(app.url)}" target="_blank" rel="noopener noreferrer" data-open="${escapeHTML(app.id)}">Open <span>↗</span></a></div>
    </article>`;
  }
  function filteredApps() {
    const term = searchTerm.trim().toLowerCase();
    return apps.filter(app => {
      const categoryMatch = activeCategory === "All" || app.category === activeCategory;
      const text = `${app.name} ${app.category} ${app.description} ${app.tags || ""}`.toLowerCase();
      return categoryMatch && (!term || text.includes(term));
    });
  }
  function renderApps() {
    const results = filteredApps();
    $("appGrid").innerHTML = results.map(card).join("");
    $("appGrid").hidden = results.length === 0;
    $("emptyState").hidden = results.length !== 0;
    $("resultsTitle").textContent = activeCategory === "All" ? (searchTerm ? "Search results" : "Popular destinations") : activeCategory;
    $("resultsCount").textContent = `${results.length} ${results.length === 1 ? "destination" : "destinations"}`;
    $("clearSearch").hidden = !searchTerm;
    renderCategories();
  }
  function renderFavorites() {
    const savedApps = favorites.map(id => apps.find(app => app.id === id)).filter(Boolean);
    $("favoriteGrid").innerHTML = savedApps.map(card).join("");
    $("favoriteGrid").hidden = savedApps.length === 0;
    $("favoriteEmpty").hidden = savedApps.length !== 0;
  }
  function toggleFavorite(id) {
    favorites = favorites.includes(id) ? favorites.filter(item => item !== id) : [...favorites, id];
    writeStore("onehub-favorites", favorites);
    renderApps(); renderFavorites();
    const app = apps.find(item => item.id === id);
    showToast(favorites.includes(id) ? `${app.name} added to favourites` : `${app.name} removed from favourites`);
  }
  function openApp(id) {
    recent = [id, ...recent.filter(item => item !== id)].slice(0, 8);
    writeStore("onehub-recent", recent);
  }
  function setSearch(value) {
    searchTerm = value; favoritesMode = false;
    $("favoriteResults").hidden = true;
    $("apps").scrollIntoView({behavior:"smooth", block:"start"});
    renderApps();
  }

  $("categoryList").addEventListener("click", e => {
    const button = e.target.closest("[data-category]"); if (!button) return;
    activeCategory = button.dataset.category; favoritesMode = false;
    $("favoriteResults").hidden = true; renderApps();
    $("apps").scrollIntoView({behavior:"smooth", block:"start"});
  });
  document.addEventListener("click", e => {
    const fav = e.target.closest("[data-favorite]");
    if (fav) { toggleFavorite(fav.dataset.favorite); return; }
    const link = e.target.closest("[data-open]");
    if (link) openApp(link.dataset.open);
  });
  $("searchInput").addEventListener("input", e => {
    searchTerm = e.target.value; favoritesMode = false; $("favoriteResults").hidden = true; renderApps();
  });
  $("clearSearch").addEventListener("click", () => { $("searchInput").value = ""; searchTerm = ""; renderApps(); $("searchInput").focus(); });
  document.querySelectorAll("[data-query]").forEach(button => button.addEventListener("click", () => {
    const value = button.dataset.query; $("searchInput").value = value; setSearch(value);
  }));
  $("resetFilters").addEventListener("click", () => {
    activeCategory = "All"; searchTerm = ""; $("searchInput").value = ""; renderApps();
  });
  $("showFavorites").addEventListener("click", () => {
    $("favoriteResults").hidden = false; renderFavorites();
    $("favoriteResults").scrollIntoView({behavior:"smooth",block:"start"});
  });
  $("showAll").addEventListener("click", () => {
    $("favoriteResults").hidden = true; activeCategory = "All"; searchTerm = ""; $("searchInput").value = ""; renderApps();
    $("apps").scrollIntoView({behavior:"smooth",block:"start"});
  });
  const menu = document.querySelector(".desktop-nav");
  $("mobileMenu").addEventListener("click", () => menu.classList.toggle("open"));
  menu.addEventListener("click", e => { if (e.target.closest("a")) menu.classList.remove("open"); });
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName)) { e.preventDefault(); $("searchInput").focus(); }
    if (e.key === "Escape") { $("searchInput").blur(); menu.classList.remove("open"); }
  });
  $("year").textContent = new Date().getFullYear();
  renderApps(); renderFavorites();
})();
