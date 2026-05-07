// games.js
(() => {
  "use strict";

  const DEBUG = true;

  function log(...args) {
    if (DEBUG) console.log("[games.js]", ...args);
  }

  function warn(...args) {
    console.warn("[games.js]", ...args);
  }

  function err(...args) {
    console.error("[games.js]", ...args);
  }

  const GAME_CATALOG = {
    "/games/2048/": {
      name: "2048",
      description: "The classic 2048 number merging game on The RR Web.",
      tags: ["puzzle", "merge", "Latest"],
      rTouchMode: "d-pad",
      interface: "touch-keyboard"
    },
    "/games/basket-random/": {
      name: "Basket Random",
      description: "A fun and chaotic physics-based basketball game for one or two players.",
      tags: ["sports", "basketball", "2-player", "Latest"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/basketball-stars/": {
      name: "Basketball Stars",
      description: "Show off your basketball skills in this fast-paced sports game.",
      tags: ["sports", "basketball", "multiplayer"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/bitlife/": {
      name: "BitLife",
      description: "A comprehensive life simulator where every choice determines your future.",
      tags: ["simulation", "life", "strategy"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/blackjack/": {
      name: "Blackjack",
      description: "The classic card game of 21 against the dealer.",
      tags: ["cards", "casino", "strategy"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/block-blast/": {
      name: "Block Blast",
      description: "A block-matching puzzle game to test your spatial logic.",
      tags: ["puzzle", "matching", "blocks"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/clash-of-tanks/": {
      name: "Clash of Tanks",
      description: "Deploy tanks and use strategy to destroy the enemy base.",
      tags: ["action", "strategy", "war"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/cluster-rush/": {
      name: "Cluster Rush",
      description: "Jump between moving trucks in this high-speed platformer.",
      tags: ["platformer", "action", "reflex"],
      rTouchMode: "left-right-up",
      interface: "keyboard"
    },
    "/games/cookie-clicker/": {
      name: "Cookie Clicker",
      description: "Bake an endless amount of cookies in this addictive idle game.",
      tags: ["idle", "clicker", "casual"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/dadish/": {
      name: "Dadish",
      description: "A platforming adventure featuring a radish who is also a dad.",
      tags: ["platformer", "adventure", "retro"],
      rTouchMode: "left-right-up",
      interface: "keyboard"
    },
    "/games/dadish-2/": {
      name: "Dadish 2",
      description: "The radish dad returns for more challenging platforming levels.",
      tags: ["platformer", "adventure", "sequel"],
      rTouchMode: "left-right-up",
      interface: "keyboard"
    },
    "/games/dadish-3/": {
      name: "Dadish 3",
      description: "The third installment of the charming radish platformer series.",
      tags: ["platformer", "adventure", "physics"],
      rTouchMode: "left-right-up",
      interface: "keyboard"
    },
    "/games/dadish-3d/": {
      name: "Dadish 3D",
      description: "Explore the world of Dadish in a fully 3D platforming environment.",
      tags: ["3d", "platformer", "adventure"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/drift-boss/": {
      name: "Drift Boss",
      description: "Master the art of drifting on a narrow, winding platform.",
      tags: ["driving", "skill", "casual"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/drive-mad/": {
      name: "Drive Mad",
      description: "A physics-based car game with increasingly difficult obstacles.",
      tags: ["driving", "physics", "skill"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/ducklife-4/": {
      name: "Duck Life 4",
      description: "Train your duck to be the ultimate athlete in various disciplines.",
      tags: ["racing", "simulation", "training"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/flappy-bird/": {
      name: "Flappy Bird",
      description: "Navigate a bird through pipes in this classic high-difficulty game.",
      tags: ["arcade", "reflex", "skill"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/football-legends/": {
      name: "Football Legends",
      description: "Football Legends by MadPuffers is a fast-paced, action-packed cartoon soccer game featuring 1v1 or 2v2 matches with over 20 teams",
      tags: ["sports", "football", "2-player"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/fruit-ninja/": {
      name: "Fruit Ninja",
      description: "Slice fruit and avoid bombs in this fast-paced arcade game.",
      tags: ["action", "arcade", "reflex"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/funny-shooter-2/": {
      name: "Funny Shooter 2",
      description: "A wacky and colorful first-person shooter experience.",
      tags: ["shooter", "3d", "action"],
      rTouchMode: null,
      interface: "keyboard"
    },
    "/games/geometry-dash/": {
      name: "Geometry Dash",
      description: "Jump and fly your way through danger in this rhythm-based platformer.",
      tags: ["platformer", "rhythm", "skill"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/helix-jump/": {
      name: "Helix Jump",
      description: "Navigate a bouncing ball through a rotating helix tower.",
      tags: ["arcade", "casual", "physics"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/hill-draw/": {
      name: "Hill Draw",
      description: "Draw the hills to guide your vehicle safely to the finish.",
      tags: ["physics", "drawing", "casual"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/hover-racer-drive/": {
      name: "Hover Racer Drive",
      description: "High-speed futuristic racing in a hovercraft.",
      tags: ["racing", "3d", "sci-fi"],
      rTouchMode: "left-right",
      interface: "keyboard"
    },
    "/games/minecraft/": {
      name: "Minecraft",
      description: "Explore, build, and survive in an infinite blocky world.",
      tags: ["sandbox", "survival", "adventure"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/monkey-mart/": {
      name: "Monkey Mart",
      description: "Manage your own supermarket in this fun management game.",
      tags: ["simulation", "idle", "management"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/monster-tracks/": {
      name: "Monster Tracks",
      description: "Drive powerful monster trucks across rugged terrain.",
      tags: ["driving", "trucks", "physics"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/moto-x3m/": {
      name: "Moto X3M",
      description: "A thrilling bike racing game with dozens of levels.",
      tags: ["racing", "motorcycle", "stunt"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/moto-x3m-2/": {
      name: "Moto X3M 2",
      description: "The second part of the intense bike stunt racing series.",
      tags: ["racing", "motorcycle", "stunt"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/odd-bot-out/": {
      name: "Odd Bot Out",
      description: "Help a little robot escape from a factory by solving puzzles.",
      tags: ["puzzle", "physics", "adventure"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/ovo/": {
      name: "OvO",
      description: "A fast-paced platformer focused on parkour and movement.",
      tags: ["platformer", "parkour", "skill"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/paper-io-2/": {
      name: "Paper.io 2",
      description: "Capture as much territory as possible in this multiplayer arena.",
      tags: ["multiplayer", "strategy", "io"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/polytrack/": {
      name: "Polytrack",
      description: "A low-poly racing game where speed and precision are key.",
      tags: ["racing", "3d", "car"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/retro-bowl/": {
      name: "Retro Bowl",
      description: "Manage and play as an American football team in retro style.",
      tags: ["sports", "football", "management"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/retro-bowl-college/": {
      name: "Retro Bowl College",
      description: "Take control of a college football team and win the championship.",
      tags: ["sports", "football", "management"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/rooftop-snipers/": {
      name: "Rooftop Snipers",
      description: "Battle it out on rooftops in this two-player shooter.",
      tags: ["shooter", "2-player", "action"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/sausage-flip/": {
      name: "Sausage Flip",
      description: "Aim and flip the sausage to reach the finish line.",
      tags: ["physics", "casual", "puzzle"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/slope-multiplayer/": {
      name: "Slope Multiplayer",
      description: "Race against others on a steep downhill neon slope.",
      tags: ["action", "multiplayer", "reflex"],
      rTouchMode: "left-right",
      interface: "keyboard"
    },
    "/games/slope2/": {
      name: "Slope 2",
      description: "The fast-paced sequel to the original downhill slope game.",
      tags: ["action", "arcade", "reflex"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/soccer-random/": {
      name: "Soccer Random",
      description: "A silly and fun soccer game with unpredictable physics.",
      tags: ["sports", "soccer", "2-player"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/solitaire/": {
      name: "Solitaire",
      description: "The classic card-sorting game for single players.",
      tags: ["cards", "classic", "puzzle"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/stack/": {
      name: "Stack",
      description: "Stack blocks as high as you can to build a giant tower.",
      tags: ["arcade", "casual", "reflex"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/stacktris/": {
      name: "Stacktris",
      description: "A combination of stacking and Tetris with physics.",
      tags: ["puzzle", "physics", "arcade"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/stickman-fight/": {
      name: "Stickman Fight",
      description: "Engage in epic stickman battles with various weapons.",
      tags: ["action", "fighting", "stickman"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/stickman-hook/": {
      name: "Stickman Hook",
      description: "Swing through levels using a grappling hook like a pro.",
      tags: ["action", "physics", "skill"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/subway-surfers/": {
      name: "Subway Surfers",
      description: "Run, jump, and dodge trains in this famous endless runner.",
      tags: ["runner", "action", "reflex"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/survival-race/": {
      name: "Survival Race",
      description: "Compete in a race where staying alive is the only goal.",
      tags: ["racing", "action", "survival"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/there-is-no-game/": {
      name: "There Is No Game",
      description: "A meta-adventure that claims to be anything but a game.",
      tags: ["puzzle", "comedy", "adventure"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/time-shooter-2/": {
      name: "Time Shooter 2",
      description: "An action game where time only moves when you move.",
      tags: ["shooter", "action", "strategy"],
      rTouchMode: null,
      interface: "keyboard"
    },
    "/games/tiny-fishing/": {
      name: "Tiny Fishing",
      description: "Catch and upgrade your way to becoming a fishing expert.",
      tags: ["casual", "fishing", "upgrade"],
      rTouchMode: null,
      interface: "touch-keyboard"
    },
    "/games/tomb-of-the-mask/": {
      name: "Tomb of the Mask",
      description: "Explore a fast-paced vertical labyrinth filled with traps.",
      tags: ["arcade", "action", "retro"],
      rTouchMode: "d-pad",
      interface: "touch-keyboard"
    },
    "/games/wordle/": {
      name: "Wordle",
      description: "Guess the hidden word in six attempts in this daily puzzle.",
      tags: ["puzzle", "word", "challenge"],
      rTouchMode: null,
      interface: "touch-keyboard"
    }
  };

  const SITE_KEYWORDS = ["r", "rr", "games", "fun", "web"];

  const RR_HEAD_TAGS = [
    '<link id="favicon" rel="icon" type="image/x-icon" href="/logos/RRlogo12.png">',
    '<link rel="shortcut icon" href="/logos/RRlogo12.png" type="image/x-icon">',
    '<meta name="author" content="Rutham Renish">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="theme-color" content="#2a2a2a">',
    '<link rel="apple-touch-icon" href="/logos/RRlogo11.jpg">',
    '<link rel="apple-touch-startup-image" href="/logos/RRlogo12.png">'
  ];

  const RR_SCRIPT_TAGS = [
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>',
    '<script defer src="https://cloud.umami.is/script.js" data-website-id="f493113c-eb84-4958-809a-c84a5c898bf5"></script>',
    '<script src="/rtouch.js"></script>'
  ];

  function collectAllTagsFromCatalog(catalog) {
    const tags = new Set();

    for (const game of Object.values(catalog || {})) {
      if (!game || !Array.isArray(game.tags)) continue;
      for (const tag of game.tags) {
        const clean = String(tag || "").trim();
        if (clean) tags.add(clean);
      }
    }

    return Array.from(tags).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );
  }

  window.RRGameCatalog = GAME_CATALOG;
  window.RRAllTags = collectAllTagsFromCatalog(GAME_CATALOG);
  console.log("[games.js]", "exported RRAllTags:", window.RRAllTags.length);

  function normalizePath(pathname) {
    let path = String(pathname || "/");
    path = path.replace(/index\.html$/i, "");
    if (!path.endsWith("/")) path += "/";
    return path;
  }

  function isHomePage() {
    return normalizePath(window.location.pathname) === "/";
  }

  function getGameDataForCurrentPage() {
    const currentPath = normalizePath(window.location.pathname);
    log("current path:", currentPath);
    return GAME_CATALOG[currentPath] || null;
  }

  function ensureMeta(name) {
    let meta = document.querySelector(`meta[name="${name}"]`);
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = name;
      document.head.appendChild(meta);
      log(`created meta[name="${name}"]`);
    }
    return meta;
  }

  function setOrCreateTag(tagName, attrs, parent = document.head) {
    const el = document.createElement(tagName);
    for (const [key, value] of Object.entries(attrs)) {
      el.setAttribute(key, value);
    }
    parent.appendChild(el);
    return el;
  }

  function injectHeadTags() {
    log("injecting shared head tags...");

    if (!document.getElementById("favicon")) {
      setOrCreateTag("link", {
        id: "favicon",
        rel: "icon",
        type: "image/x-icon",
        href: "/logos/RRlogo12.png"
      });
      log("added favicon");
    }

    if (!document.querySelector('link[rel="shortcut icon"]')) {
      setOrCreateTag("link", {
        rel: "shortcut icon",
        href: "/logos/RRlogo12.png",
        type: "image/x-icon"
      });
      log("added shortcut icon");
    }

    if (!document.querySelector('meta[name="author"]')) {
      setOrCreateTag("meta", { name: "author", content: "Rutham Renish" });
      log("added author meta");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
      log("added apple-mobile-web-app-capable");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" });
      log("added status bar style");
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      setOrCreateTag("meta", { name: "theme-color", content: "#2a2a2a" });
      log("added theme-color");
    }

    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      setOrCreateTag("link", { rel: "apple-touch-icon", href: "/logos/RRlogo11.jpg" });
      log("added apple-touch-icon");
    }

    if (!document.querySelector('link[rel="apple-touch-startup-image"]')) {
      setOrCreateTag("link", { rel: "apple-touch-startup-image", href: "/logos/RRlogo12.png" });
      log("added apple-touch-startup-image");
    }

    log("head tag injection complete");
  }

  function injectScriptTagFromHTML(html, index) {
    const temp = document.createElement("div");
    temp.innerHTML = html.trim();
    const original = temp.firstElementChild;

    if (!original || original.tagName.toLowerCase() !== "script") {
      warn(`tag #${index} is not a script tag`, html);
      return Promise.resolve();
    }

    const src = original.getAttribute("src");
    const exists = src
      ? Array.from(document.scripts).some(s => {
          try {
            return new URL(s.src).href === new URL(src, document.baseURI).href;
          } catch {
            return false;
          }
        })
      : false;

    if (exists) {
      log(`script already exists, skipping #${index}:`, src);
      return Promise.resolve();
    }

    const script = document.createElement("script");
    for (const attr of original.attributes) {
      script.setAttribute(attr.name, attr.value);
    }

    return new Promise(resolve => {
      script.addEventListener("load", () => {
        log(`loaded script #${index}:`, src || "[inline script]");
        resolve();
      });

      script.addEventListener("error", e => {
        err(`failed script #${index}:`, src || "[inline script]", e);
        resolve();
      });

      document.body.appendChild(script);
      log(`appended script #${index}:`, src || "[inline script]");
    });
  }

  function getRTouchScriptSrc(mode) {
    const clean = String(mode || "").trim().toLowerCase();
    log("rTouchMode raw:", mode, "clean:", clean);

    if (!clean) return null;

    if (clean === "left-right" || clean === "d-pad" || clean === "left-right-up") {
      return `/rtouch/${clean}.js`;
    }

    warn("unknown rTouchMode:", clean);
    return null;
  }

  function matchesQuery(game, query) {
    const q = String(query || "").trim().toLowerCase();
    if (!q) return true;

    const name = String(game.name || "").toLowerCase();
    const tags = Array.isArray(game.tags) ? game.tags.join(" ").toLowerCase() : "";
    const desc = String(game.description || "").toLowerCase();

    return name.includes(q) || tags.includes(q) || desc.includes(q);
  }

  function getAllGamesSorted() {
    const list = Object.entries(GAME_CATALOG).sort((a, b) => {
      return String(a[1].name || "").localeCompare(String(b[1].name || ""), undefined, {
        sensitivity: "base"
      });
    });
    console.log("[LIBRARY]", "sorted games count:", list.length);
    return list;
  }

  function createGameCard(path, game) {
    const card = document.createElement("a");
    card.className = "game-thumbnail";
    card.href = path;
    card.dataset.name = String(game.name || "").toLowerCase();
    card.dataset.tags = Array.isArray(game.tags) ? game.tags.join(" ") : "";
    card.dataset.umamiEvent = String(game.name || "").replace(/\s+/g, "-");

    const img = document.createElement("img");
    img.className = "game-thumbnail";
    img.src = `${path}logo.png`;
    img.alt = game.name;
    img.loading = "lazy";

    const title = document.createElement("p");
    title.textContent = game.name;

    card.appendChild(img);
    card.appendChild(title);
    return card;
  }

  function parseLogEntry(entry) {
    if (entry && typeof entry === "object") {
      return {
        text: String(entry.text || entry.game || entry.name || "").trim(),
        path: String(entry.path || "").trim(),
        game: String(entry.game || entry.name || "").trim()
      };
    }

    const raw = String(entry || "").trim();
    const match = raw.match(/^\[[^\]]+\]\s*(.*)$/);
    const game = (match ? match[1] : raw).trim();

    return {
      text: raw,
      path: "",
      game
    };
  }

  function getPlayStateSnapshot() {
    try {
      if (window.RRPlay && typeof window.RRPlay.getState === "function") {
        return window.RRPlay.getState() || {};
      }
    } catch (e) {
      warn("RRPlay getState failed:", e);
    }

    try {
      return JSON.parse(localStorage.getItem("rr_play_state") || "{}") || {};
    } catch {
      return {};
    }
  }

  function findGameByNameOrPath(name, path) {
    if (path && GAME_CATALOG[path]) {
      return { path, game: GAME_CATALOG[path] };
    }

    const cleanName = String(name || "").toLowerCase();
    for (const [p, game] of Object.entries(GAME_CATALOG)) {
      if (String(game.name || "").toLowerCase() === cleanName) {
        return { path: p, game };
      }
    }

    return null;
  }

  function getRecentGamesForHomepage(limit = 10) {
    const state = getPlayStateSnapshot();
    const logs = Array.isArray(state.logs) ? state.logs : [];

    const recent = [];
    console.log("[GAMEROW]", "recent logs found:", logs.length);

    for (const entry of logs.slice(0, limit)) {
      const parsed = parseLogEntry(entry);
      const found = findGameByNameOrPath(parsed.game, parsed.path);
      console.log("[GAMEROW]", "log entry:", parsed.game || parsed.text, "path:", parsed.path || "(none)", "found:", !!found);

      if (found) {
        recent.push(found);
      }
    }

    console.log("[GAMEROW]", "recent games ready:", recent.length);
    return recent;
  }

  function renderMainView() {
    const ui = ensureHomepageShell();
    if (!ui) return;

    const main = ui.mainView || document.getElementById("rr-main-view");
    if (!main) {
      console.log("[GAMEROW]", "main view missing");
      return;
    }

    main.innerHTML = "";

    const latestItems = Object.entries(GAME_CATALOG)
      .filter(([, game]) => Array.isArray(game.tags) && game.tags.includes("Latest"))
      .sort((a, b) => String(a[1].name || "").localeCompare(String(b[1].name || ""), undefined, { sensitivity: "base" }))
      .map(([path, game]) => createGameCard(path, game));

    const recentEntries = getRecentGamesForHomepage(10).map(({ path, game }) => createGameCard(path, game));

    const latestSection = document.createElement("section");
    latestSection.className = "rr-home-row";
    const latestTitle = document.createElement("h2");
    latestTitle.textContent = "Latest Games";
    latestSection.appendChild(latestTitle);
    const latestTrack = document.createElement("div");
    latestTrack.className = "rr-home-row-track";
    if (latestItems.length) {
      latestItems.forEach(card => latestTrack.appendChild(card));
    } else {
      const p = document.createElement("p");
      p.textContent = "No Latest games marked yet.";
      latestTrack.appendChild(p);
    }
    latestSection.appendChild(latestTrack);

    const recentSection = document.createElement("section");
    recentSection.className = "rr-home-row";
    const recentTitle = document.createElement("h2");
    recentTitle.textContent = "Recently Played";
    recentSection.appendChild(recentTitle);
    const recentTrack = document.createElement("div");
    recentTrack.className = "rr-home-row-track";
    if (recentEntries.length) {
      recentEntries.forEach(card => recentTrack.appendChild(card));
    } else {
      const p = document.createElement("p");
      p.textContent = "Play a game to see it here.";
      recentTrack.appendChild(p);
    }
    recentSection.appendChild(recentTrack);

    main.appendChild(latestSection);
    main.appendChild(recentSection);

    console.log("[GAMEROW]", "rendered main view", {
      latest: latestItems.length,
      recent: recentEntries.length
    });
  }

  function ensureHomepageShell() {
    const gallery = document.querySelector(".gallery");
    console.log("[LIBRARY]", "checking gallery element:", !!gallery);

    if (!gallery) return null;

    let shell = document.getElementById("rr-home-shell");
    if (!shell) {
      shell = document.createElement("div");
      shell.id = "rr-home-shell";
      shell.style.width = "100%";
      shell.style.display = "flex";
      shell.style.flexDirection = "column";
      shell.style.alignItems = "center";
      shell.style.gap = "10px";
      gallery.appendChild(shell);
      console.log("[LIBRARY]", "created #rr-home-shell");
    }

    let tabs = document.getElementById("rr-home-tabs");
    if (!tabs) {
      tabs = document.createElement("div");
      tabs.id = "rr-home-tabs";
      tabs.style.display = "flex";
      tabs.style.justifyContent = "space-between";
      tabs.style.alignItems = "center";
      tabs.style.width = "100%";
      tabs.style.margin = "4px 0 10px";
      tabs.style.borderBottom = "1px solid rgba(65,147,201,0.6)";
      shell.appendChild(tabs);
      console.log("[LIBRARY]", "created tabs");
    }

    let mainTab = document.getElementById("rr-tab-main");
    if (!mainTab) {
      mainTab = document.createElement("button");
      mainTab.id = "rr-tab-main";
      mainTab.type = "button";
      mainTab.textContent = "Our Games";
      mainTab.style.background = "none";
      mainTab.style.border = "none";
      mainTab.style.padding = "8px 0";
      mainTab.style.fontFamily = "inherit";
      mainTab.style.fontSize = "18px";
      mainTab.style.cursor = "pointer";
      tabs.appendChild(mainTab);
    }

    let libTab = document.getElementById("rr-tab-library");
    if (!libTab) {
      libTab = document.createElement("button");
      libTab.id = "rr-tab-library";
      libTab.type = "button";
      libTab.textContent = "Game Library";
      libTab.style.background = "none";
      libTab.style.border = "none";
      libTab.style.padding = "8px 0";
      libTab.style.fontFamily = "inherit";
      libTab.style.fontSize = "18px";
      libTab.style.cursor = "pointer";
      tabs.appendChild(libTab);
    }

    let mainView = document.getElementById("rr-main-view");
    if (!mainView) {
      mainView = document.createElement("div");
      mainView.id = "rr-main-view";
      mainView.style.width = "100%";
      shell.appendChild(mainView);
      console.log("[LIBRARY]", "created main view");
    }

    let libraryView = document.getElementById("rr-library-view");
    if (!libraryView) {
      libraryView = document.createElement("div");
      libraryView.id = "rr-library-view";
      libraryView.style.width = "100%";
      libraryView.style.display = "none";
      shell.appendChild(libraryView);
      console.log("[LIBRARY]", "created library view");
    }

    let controls = document.getElementById("rr-library-controls");
    if (!controls) {
      controls = document.createElement("div");
      controls.id = "rr-library-controls";
      controls.style.display = "flex";
      controls.style.justifyContent = "center";
      controls.style.alignItems = "center";
      controls.style.gap = "12px";
      controls.style.flexWrap = "wrap";
      controls.style.width = "100%";
      controls.style.margin = "8px 0 14px";
      libraryView.appendChild(controls);
      console.log("[LIBRARY]", "created search controls");
    }

    let search = document.getElementById("rr-library-search");
    if (!search) {
      search = document.createElement("input");
      search.id = "rr-library-search";
      search.type = "search";
      search.placeholder = "Search games...";
      search.autocomplete = "off";
      search.spellcheck = false;
      search.style.width = "min(520px, 92%)";
      search.style.maxWidth = "520px";
      search.style.padding = "10px 12px";
      search.style.border = "2px solid #5cc93b";
      search.style.borderRadius = "8px";
      search.style.background = "#dedede";
      search.style.color = "#2a2a2a";
      search.style.fontFamily = "inherit";
      search.style.fontSize = "16px";
      search.style.boxSizing = "border-box";
      controls.appendChild(search);
      console.log("[LIBRARY]", "created search box");
    }

    let count = document.getElementById("rr-library-count");
    if (!count) {
      count = document.createElement("div");
      count.id = "rr-library-count";
      count.style.color = "#dedede";
      count.style.fontSize = "15px";
      count.style.whiteSpace = "nowrap";
      controls.appendChild(count);
      console.log("[LIBRARY]", "created count label");
    }

    let grid = document.getElementById("rr-library-grid");
    if (!grid) {
      grid = document.createElement("div");
      grid.id = "rr-library-grid";
      grid.style.display = "flex";
      grid.style.justifyContent = "center";
      grid.style.gap = "20px";
      grid.style.flexWrap = "wrap";
      grid.style.width = "100%";
      grid.style.marginTop = "8px";
      libraryView.appendChild(grid);
      console.log("[LIBRARY]", "created grid");
    }

    function setTabState(active) {
      if (active === "main") {
        mainTab.style.color = "#5cc93b";
        mainTab.style.fontWeight = "bold";
        libTab.style.color = "#4193c9";
        libTab.style.fontWeight = "normal";
        mainView.style.display = "block";
        libraryView.style.display = "none";
        console.log("[GAMEROW]", "tab -> main");
      } else {
        mainTab.style.color = "#4193c9";
        mainTab.style.fontWeight = "normal";
        libTab.style.color = "#5cc93b";
        libTab.style.fontWeight = "bold";
        mainView.style.display = "none";
        libraryView.style.display = "block";
        console.log("[GAMEROW]", "tab -> library");
      }
    }

    if (!mainTab.dataset.rrBound) {
      mainTab.dataset.rrBound = "1";
      mainTab.addEventListener("click", () => {
        console.log("[LIBRARY]", "main tab clicked");
        setTabState("main");
      });
    }

    if (!libTab.dataset.rrBound) {
      libTab.dataset.rrBound = "1";
      libTab.addEventListener("click", () => {
        console.log("[LIBRARY]", "library tab clicked");
        setTabState("library");
      });
    }

    setTabState("main");

    return { shell, tabs, mainTab, libTab, mainView, libraryView, controls, search, count, grid };
  }

  function renderLibraryView() {
    console.log("[LIBRARY]", "renderLibraryView start");

    const ui = ensureHomepageShell();
    if (!ui) {
      console.warn("[LIBRARY]", "gallery not found, cannot render library yet");
      return false;
    }

    const { search, count, grid } = ui;
    const allGames = getAllGamesSorted();

    function draw() {
      const query = String(search.value || "").trim();
      const shown = allGames.filter(([, game]) => matchesQuery(game, query));

      grid.innerHTML = "";

      if (shown.length === 0) {
        const empty = document.createElement("p");
        empty.textContent = "No games found.";
        grid.appendChild(empty);
        console.log("[LIBRARY]", "draw: no matches for query:", query);
      } else {
        const frag = document.createDocumentFragment();
        for (const [path, game] of shown) {
          frag.appendChild(createGameCard(path, game));
        }
        grid.appendChild(frag);
        console.log("[LIBRARY]", "draw: rendered cards:", shown.length, "query:", query);
      }

      count.textContent = `${shown.length} / ${allGames.length} games`;
      console.log("[LIBRARY]", "count updated:", count.textContent);
    }

    if (!search.dataset.rrBound) {
      search.dataset.rrBound = "1";
      search.addEventListener("input", () => {
        console.log("[LIBRARY]", "search input:", search.value);
        draw();
      });
      search.addEventListener("search", () => {
        console.log("[LIBRARY]", "search event:", search.value);
        draw();
      });
      console.log("[LIBRARY]", "search listeners attached");
    }

    draw();
    console.log("[LIBRARY]", "renderLibraryView done");
    return true;
  }

  let __rrHomeInitStarted = false;

  function initHomepage() {
    if (__rrHomeInitStarted) {
      console.log("[LIBRARY]", "homepage init already started, skipping");
      return;
    }
    __rrHomeInitStarted = true;

    console.log("[LIBRARY]", "homepage init start", {
      path: window.location.pathname,
      readyState: document.readyState
    });

    ensureHomepageShell();
    renderMainView();
    renderLibraryView();

    console.log("[LIBRARY]", "homepage init finished");
  }

  function rrStamp(date = new Date()) {
    const pad = (n) => String(n).padStart(2, "0");
    return `[${pad(date.getHours())}.${pad(date.getMinutes())}.${pad(date.getSeconds())} ${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}]`;
  }

  async function injectScripts(game) {
    log("injecting shared scripts...");
    log("before injection, scripts on page:", document.scripts.length);

    for (let i = 0; i < RR_SCRIPT_TAGS.length; i++) {
      await injectScriptTagFromHTML(RR_SCRIPT_TAGS[i], i + 1);
    }

    const rTouchSrc = getRTouchScriptSrc(game && game.rTouchMode);
    log("resolved rtouch src:", rTouchSrc);

    if (rTouchSrc) {
      const exists = Array.from(document.scripts).some(s => {
        try {
          return new URL(s.src).href === new URL(rTouchSrc, document.baseURI).href;
        } catch {
          return false;
        }
      });

      log("rtouch already exists?:", exists);

      if (!exists) {
        await new Promise(resolve => {
          const s = document.createElement("script");
          s.src = rTouchSrc;
          s.async = false;

          s.addEventListener("load", () => {
            log("loaded per-game rtouch script:", rTouchSrc);
            resolve();
          });

          s.addEventListener("error", e => {
            err("failed per-game rtouch script:", rTouchSrc, e);
            resolve();
          });

          document.body.appendChild(s);
          log("appended per-game rtouch script:", rTouchSrc);
        });
      }
    } else {
      log("no per-game rtouch script needed");
    }

    log("after injection, scripts on page:", document.scripts.length);
  }

  function updateHeadForGame(game) {
    if (!game) return;

    log("updating page-specific head fields for:", game.name);

    document.title = game.name;

    const descriptionMeta = ensureMeta("description");
    descriptionMeta.content = game.description;

    const keywordsMeta = ensureMeta("keywords");
    const gameKeywords = [
      ...SITE_KEYWORDS,
      game.name.toLowerCase(),
      ...(Array.isArray(game.tags) ? game.tags.map(t => String(t).toLowerCase()) : [])
    ];
    keywordsMeta.content = [...new Set(gameKeywords)].join(", ");

    log("title set to:", document.title);
    log("description set to:", descriptionMeta.content);
    log("keywords set to:", keywordsMeta.content);
  }

  function parseStoredLogEntry(entry) {
    if (entry && typeof entry === "object") {
      return {
        game: String(entry.game || entry.name || "").trim(),
        path: String(entry.path || "").trim(),
        text: String(entry.text || "").trim()
      };
    }

    const raw = String(entry || "").trim();
    const match = raw.match(/^\[[^\]]+\]\s*(.*)$/);
    return {
      game: (match ? match[1] : raw).trim(),
      path: "",
      text: raw
    };
  }

  function rrGetRecentGames(limit = 10) {
    const state = (window.RRPlay && typeof window.RRPlay.getState === "function")
      ? window.RRPlay.getState()
      : JSON.parse(localStorage.getItem("rr_play_state") || "{}");

    const logs = Array.isArray(state && state.logs) ? state.logs : [];
    console.log("[GAMEROW]", "read logs:", logs.length);

    const picked = [];
    for (const entry of logs.slice(0, limit)) {
      const parsed = parseStoredLogEntry(entry);
      const targetPath = parsed.path && GAME_CATALOG[parsed.path] ? parsed.path : "";
      let match = null;

      if (targetPath) {
        match = { path: targetPath, game: GAME_CATALOG[targetPath] };
      } else {
        const cleanName = String(parsed.game || "").toLowerCase();
        for (const [path, game] of Object.entries(GAME_CATALOG)) {
          if (String(game.name || "").toLowerCase() === cleanName) {
            match = { path, game };
            break;
          }
        }
      }

      console.log("[GAMEROW]", "entry:", parsed.game || parsed.text || "(blank)", "matched:", !!match);
      if (match) picked.push(match);
    }

    return picked;
  }

  function rrRenderMainRowSection(titleText, cards, emptyText) {
    const section = document.createElement("section");
    section.className = "rr-home-row";

    const title = document.createElement("h2");
    title.textContent = titleText;
    section.appendChild(title);

    const track = document.createElement("div");
    track.className = "rr-home-row-track";

    if (cards.length) {
      for (const card of cards) track.appendChild(card);
    } else {
      const p = document.createElement("p");
      p.textContent = emptyText;
      track.appendChild(p);
    }

    section.appendChild(track);
    return section;
  }

  function renderMainView() {
    const ui = ensureHomepageShell();
    if (!ui) return;

    const mainView = ui.mainView || document.getElementById("rr-main-view");
    if (!mainView) {
      console.log("[GAMEROW]", "main view missing");
      return;
    }

    mainView.innerHTML = "";

    const latestCards = Object.entries(GAME_CATALOG)
      .filter(([, game]) => Array.isArray(game.tags) && game.tags.includes("Latest"))
      .sort((a, b) => String(a[1].name || "").localeCompare(String(b[1].name || ""), undefined, { sensitivity: "base" }))
      .map(([path, game]) => createGameCard(path, game));

    const recentCards = rrGetRecentGames(10).map(({ path, game }) => createGameCard(path, game));

    mainView.appendChild(rrRenderMainRowSection("Latest Games", latestCards, "No Latest games marked yet."));
    mainView.appendChild(rrRenderMainRowSection("Recently Played", recentCards, "Play a game to see it here."));

    console.log("[GAMEROW]", "rendered main view", {
      latest: latestCards.length,
      recent: recentCards.length
    });
  }

  async function initGamePage() {
    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("no game data found for this path. nothing injected.");
      return;
    }

    injectHeadTags();
    updateHeadForGame(game);
    await injectScripts(game);

    if (window.RRPlay && typeof window.RRPlay.startGame === "function") {
      window.RRPlay.startGame({
        path: normalizePath(window.location.pathname),
        name: game.name,
        interface: game.interface || "",
        rTouchMode: game.rTouchMode || null
      });
      log("play session started for:", game.name);

      if (window.RRPlay && typeof window.RRPlay.flush === "function") {
        window.RRPlay.flush(true).catch(e => warn("play flush failed:", e));
      }
    }

    log("game page init finished successfully");
  }

  async function init() {
    log("init started");
    log("document.readyState =", document.readyState);

    const home = isHomePage();
    console.log("[LIBRARY]", "isHomePage =", home);

    if (home) {
      initHomepage();
      return;
    }

    await initGamePage();
  }

  if (document.readyState === "loading") {
    log("waiting for domcontentloaded...");
    document.addEventListener("DOMContentLoaded", () => {
      init().catch(e => err("init failed:", e));
    });
  } else {
    init().catch(e => err("init failed:", e));
  }
})();
