(() => {
  // Load app data safely
  const source = window.ONEHUB_APPS;

  const apps = Array.isArray(source)
    ? source
    : Array.isArray(source?.apps)
      ? source.apps
      : Object.values(source || {}).filter(
          item => item && typeof item === "object" && item.name
        );

  const $ = (id) => document.getElementById(id);

  const categories = [
    "All", "Social", "Video", "Music", "Shopping",
    "AI Tools", "Design", "Productivity", "Education",
    "Travel", "Food", "Work"
  ];

  const categoryIcons = {
    "All":"✦", "Social":"◎", "Video":"▶️",
    "Music":"♫", "Shopping":"◇", "AI Tools":"✧",
    "Design":"◈", "Productivity":"▤", "Education":"⌂",
    "Travel":"⌖", "Food":"♨", "Work":"▣"
  };

  // Brand logo identifiers for Simple Icons
  const logoSlugs = {
    "YouTube": "youtube",
    "Netflix": "netflix",
    "Prime Video": "primevideo",
    "Spotify": "spotify",
    "Instagram": "instagram",
    "WhatsApp": "whatsapp",
    "Facebook": "facebook",
    "X": "x",
    "Telegram": "telegram",
    "Amazon India": "amazon",
    "Flipkart": "flipkart",
    "Myntra": "myntra",
    "Meesho": "meesho",
    "ChatGPT": "openai",
    "Google Gemini": "googlegemini",
    "Canva": "canva",
    "remove.bg": "removebg",
    "Adobe Express": "adobeexpress",
    "VistaCreate": "vistacreate",
    "Figma": "figma",
    "Google": "google",
    "Gmail": "gmail",
    "Google Drive": "googledrive",
    "Notion": "notion",
    "Coursera": "coursera",
    "Khan Academy": "khanacademy",
    "Wikipedia": "wikipedia",
    "IRCTC": "irctc",
    "MakeMyTrip": "makemytrip",
    "Google Maps": "googlemaps",
    "Zomato": "zomato",
    "Swiggy": "swiggy",
    "LinkedIn": "linkedin",
    "GitHub": "github",
    "JioHotstar": "jiohotstar",
    "Apple Music": "applemusic",
    "SoundCloud": "soundcloud",
    "Pinterest": "pinterest",
    "Reddit": "reddit",
    "Discord": "discord",
    "Snapchat": "snapchat",
    "Microsoft Outlook": "microsoftoutlook",
    "Microsoft OneDrive": "microsoftonedrive",
    "Trello": "trello",
    "Microsoft Copilot": "microsoftcopilot"
  };

  let activeCategory = "All";
  let searchTerm = "";
  let favorites = readStore("onehub-favorites", []);
  let recent = readStore("onehub-recent", []);
  let favoritesMode = false;
  let toastTimer;

  function readStore(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return Array.isArray(value) ? value : fallback;
    } catch {
      return fallback;
    }
  }

  function writeStore(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      showToast("Your browser could not save this on this device.");
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, c => ({
      "&":"&amp;",
      "<":"&lt;",
      ">":"&gt;",
      '"':"&quot;",
      "'":"&#39;"
    }[c]));
  }

  function detailUrl(app) {
    return `app.html?app=${encodeURIComponent(app.id)}`;
  }

  // Get app logo from Simple Icons
  function getAppLogo(app) {
    const slug = logoSlugs[app.name];

    if (!slug) return "";

    return `https://cdn.simpleicons.org/${slug}/FFFFFF`;
  }

  // Reusable logo HTML
  function logoHTML(app, className = "app-logo") {
    const logo = getAppLogo(app);

    return `
      <span class="${className}"
        style="background:${escapeHTML(app.color)}">
        ${logo ? `
          <img
            src="${logo}"
            alt="${escapeHTML(app.name)} logo"
            loading="lazy"
            onerror="this.style.display='none';this.parentElement.textContent='${escapeHTML(app.initials)}';">
        ` : escapeHTML(app.initials)}
      </span>
    `;
  }

  function showToast(message) {
    const toast = $("toast");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);
    toastTimer = setTimeout(
      () => toast.classList.remove("show"), 2200
    );
  }

  // Categories
  function renderCategories() {
    $("categoryList").innerHTML = categories.map(cat => `
      <button class="category-button ${activeCategory === cat ? "selected" : ""}"
        data-category="${escapeHTML(cat)}">
        <span class="category-icon">${categoryIcons[cat] || "✦"}</span>
        <span>${escapeHTML(cat === "All" ? "All apps" : cat)}</span>
      </button>
    `).join("");
  }

  // App card
  function card(app) {
    const saved = favorites.includes(app.id);
    const logo = getAppLogo(app);

    return `
      <article class="app-card">
        <div class="card-top">
          <a href="${detailUrl(app)}"
             class="app-logo"
             style="background:${escapeHTML(app.color)};text-decoration:none;"
             aria-label="View ${escapeHTML(app.name)} details">
            ${logo ? `
              <img
                src="${logo}"
                alt="${escapeHTML(app.name)} logo"
                loading="lazy"
                onerror="this.style.display='none';this.parentElement.textContent='${escapeHTML(app.initials)}';">
            ` : escapeHTML(app.initials)}
          </a>

          <button class="fav-button ${saved ? "saved" : ""}"
            data-favorite="${escapeHTML(app.id)}"
            aria-label="${saved ? "Remove from" : "Add to"} favourites"
            title="${saved ? "Remove favourite" : "Add favourite"}">
            ${saved ? "★" : "☆"}
          </button>
        </div>

        <h3>
          <a href="${detailUrl(app)}"
             style="color:inherit;text-decoration:none;">
            ${escapeHTML(app.name)}
          </a>
        </h3>

        <p>${escapeHTML(app.description)}</p>

        <div class="card-bottom">
          <span class="app-category">
            ${escapeHTML(app.category)}
          </span>

          <a class="open-link"
            href="${escapeHTML(app.url)}"
            target="_blank"
            rel="noopener noreferrer"
            data-open="${escapeHTML(app.id)}">
            Open <span>↗️</span>
          </a>
        </div>
      </article>
    `;
  }

  // Recently opened section
  function renderRecentlyOpened() {
    const section = $("recentlyOpenedSection");
    const grid = $("recentlyOpenedGrid");

    if (!section || !grid) return;

    const recentApps = recent
      .map(id => apps.find(app => app.id === id))
      .filter(Boolean);

    section.hidden = recentApps.length === 0;

    grid.innerHTML = recentApps.map(app => `
      <a class="top-app-card"
         href="${escapeHTML(app.url)}"
         target="_blank"
         rel="noopener noreferrer"
         data-open="${escapeHTML(app.id)}">

        ${logoHTML(app, "top-app-logo")}

        <span class="top-app-name">
          ${escapeHTML(app.name)}
        </span>

        <span style="margin-left:auto;color:#a99dff">↗️</span>
      </a>
    `).join("");
  }

  // Filter apps
  function filteredApps() {
    const term = searchTerm.trim().toLowerCase();

    return apps.filter(app => {
      const categoryMatch =
        activeCategory === "All" || app.category === activeCategory;

      const text = `${app.name} ${app.category} ${app.description} ${app.tags || ""}`
        .toLowerCase();

      return categoryMatch && (!term || text.includes(term));
    });
  }

  // Search suggestions
  function renderSearchSuggestions() {
    const panel = $("searchSuggestions");
    const term = searchTerm.trim();

    if (!panel) return;

    if (!term) {
      panel.innerHTML = "";
      panel.hidden = true;
      return;
    }

    const results = filteredApps().slice(0, 8);

    if (results.length === 0) {
      panel.innerHTML = `
        <div class="search-no-results">
          No results found. Try another search.
        </div>
      `;
    } else {
      panel.innerHTML = results.map(app => `
        <a class="search-result"
          href="${escapeHTML(app.url)}"
          target="_blank"
          rel="noopener noreferrer"
          data-open="${escapeHTML(app.id)}">

          ${logoHTML(app, "search-result-logo")}

          <span class="search-result-info">
            <strong>${escapeHTML(app.name)}</strong>
            <span>${escapeHTML(app.category)} · ${escapeHTML(app.description)}</span>
          </span>

          <span class="search-result-arrow">↗️</span>
        </a>
      `).join("");
    }

    panel.hidden = false;
  }

  // Main app grid
  function renderApps() {
    const results = filteredApps();

    $("appGrid").innerHTML = results.map(card).join("");
    $("appGrid").hidden = results.length === 0;
    $("emptyState").hidden = results.length !== 0;

    $("resultsTitle").textContent =
      activeCategory === "All"
        ? (searchTerm ? "Search results" : "Popular destinations")
        : activeCategory;

    $("resultsCount").textContent =
      `${results.length} ${results.length === 1 ? "destination" : "destinations"}`;

    $("clearSearch").hidden = !searchTerm;
    $("apps").hidden = Boolean(searchTerm.trim());

    renderCategories();
  }

  // Favourites
  function renderFavorites() {
    const savedApps = favorites
      .map(id => apps.find(app => app.id === id))
      .filter(Boolean);

    $("favoriteGrid").innerHTML = savedApps.map(card).join("");
    $("favoriteGrid").hidden = savedApps.length === 0;
    $("favoriteEmpty").hidden = savedApps.length !== 0;
  }

  function toggleFavorite(id) {
    favorites = favorites.includes(id)
      ? favorites.filter(item => item !== id)
      : [...favorites, id];

    writeStore("onehub-favorites", favorites);

    renderApps();
    renderFavorites();

    const app = apps.find(item => item.id === id);

    if (app) {
      showToast(
        favorites.includes(id)
          ? `${app.name} added to favourites`
          : `${app.name} removed from favourites`
      );
    }
  }

  // Track opened apps
  function openApp(id) {
    recent = [id, ...recent.filter(item => item !== id)].slice(0, 8);

    writeStore("onehub-recent", recent);
    renderRecentlyOpened();
  }

  // Search
  function setSearch(value) {
    searchTerm = value;
    favoritesMode = false;

    $("favoriteResults").hidden = true;

    renderApps();
    renderSearchSuggestions();
  }

  // Top Apps
  function renderTopApps() {
    const topNames = [
      "YouTube",
      "WhatsApp",
      "Instagram",
      "ChatGPT",
      "Spotify"
    ];

    const topApps = topNames
      .map(name => apps.find(app =>
        app.name?.toLowerCase() === name.toLowerCase()
      ))
      .filter(Boolean);

    const grid = $("topAppsGrid");

    if (!grid) return;

    grid.innerHTML = topApps.map(app => `
      <a class="top-app-card"
         href="${escapeHTML(app.url)}"
         target="_blank"
         rel="noopener noreferrer"
         data-open="${escapeHTML(app.id)}">

        ${logoHTML(app, "top-app-logo")}

        <span class="top-app-name">
          ${escapeHTML(app.name)}
        </span>

        <span style="margin-left:auto;color:#a99dff">↗️</span>
      </a>
    `).join("");
  }

  // Category selection
  $("categoryList").addEventListener("click", e => {
    const button = e.target.closest("[data-category]");
    if (!button) return;

    activeCategory = button.dataset.category;
    favoritesMode = false;

    $("favoriteResults").hidden = true;

    renderApps();
    renderSearchSuggestions();
  });

  // App links and favourites
  document.addEventListener("click", e => {
    const fav = e.target.closest("[data-favorite]");

    if (fav) {
      toggleFavorite(fav.dataset.favorite);
      return;
    }

    const link = e.target.closest("[data-open]");

    if (link) {
      openApp(link.dataset.open);
      return;
    }

    if (!e.target.closest(".search-area")) {
      $("searchSuggestions").hidden = true;
    }
  });

  // Live search
  $("searchInput").addEventListener("input", e => {
    searchTerm = e.target.value;
    favoritesMode = false;

    $("favoriteResults").hidden = true;

    renderApps();
    renderSearchSuggestions();
  });

  $("searchInput").addEventListener("focus", () => {
    renderSearchSuggestions();
  });

  // Clear search
  $("clearSearch").addEventListener("click", () => {
    $("searchInput").value = "";
    searchTerm = "";

    renderApps();
    renderSearchSuggestions();

    $("searchInput").focus();
  });

  // Popular search shortcuts
  document.querySelectorAll("[data-query]").forEach(button => {
    button.addEventListener("click", () => {
      const value = button.dataset.query;
      $("searchInput").value = value;
      setSearch(value);
      $("searchInput").focus();
    });
  });

  // Reset filters
  $("resetFilters").addEventListener("click", () => {
    activeCategory = "All";
    searchTerm = "";
    $("searchInput").value = "";

    renderApps();
    renderSearchSuggestions();
  });

  // Show favourites
  $("showFavorites").addEventListener("click", () => {
    $("favoriteResults").hidden = false;
    renderFavorites();

    $("favoriteResults").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  // Show all apps
  $("showAll").addEventListener("click", () => {
    $("favoriteResults").hidden = true;
    activeCategory = "All";
    searchTerm = "";
    $("searchInput").value = "";

    renderApps();
    renderSearchSuggestions();

    $("apps").scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });

  // Mobile menu
  const menu = document.querySelector(".desktop-nav");

  $("mobileMenu").addEventListener("click", () => {
    menu.classList.toggle("open");
  });

  menu.addEventListener("click", e => {
    if (e.target.closest("a")) {
      menu.classList.remove("open");
    }
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", e => {
    if (
      e.key === "/" &&
      !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)
    ) {
      e.preventDefault();
      $("searchInput").focus();
    }

    if (e.key === "Escape") {
      $("searchInput").blur();
      $("searchSuggestions").hidden = true;
      menu.classList.remove("open");
    }
  });

  // Current year
  $("year").textContent = new Date().getFullYear();

  // Initial page setup
  renderApps();
  renderFavorites();
  renderTopApps();
  renderRecentlyOpened();

})();
