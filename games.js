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
    "/games/minecraft/demo/": {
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

  const RRAllTags = Array.from(
    new Set(
      Object.values(GAME_CATALOG)
        .flatMap(game => Array.isArray(game.tags) ? game.tags : [])
        .map(tag => String(tag || "").trim())
        .filter(Boolean)
        .filter(tag => tag.toLowerCase() !== "latest")
    )
  ).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

  window.RRAllTags = RRAllTags;
  log("exported RRAllTags:", RRAllTags.length);

  const SITE_KEYWORDS = ["r", "rr", "games", "fun", "web"];

  const RR_HEAD_TAGS = [
    '<link id="favicon" rel="icon" type="image/x-icon" href="/logos/RRlogo12.png">',
    '<link rel="shortcut icon" href="/logos/RRlogo12.png" type="image/x-icon">',
    '<meta name="author" content="Rutham Renish">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="theme-color" content="#2a2a2a">',
    '<link rel="apple-touch-icon" href="/logos/RRlogo11.jpg">',
    '<link rel="apple-touch-startup-image" href="/logos/RRlogo12.png">',
    '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">'
  ];

  const RR_SCRIPT_TAGS = [
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>',
    '<script defer src="https://cloud.umami.is/script.js" data-website-id="f493113c-eb84-4958-809a-c84a5c898bf5"></script>',
    '<script src="/rtouch.js"></script>'
  ];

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

  function rrEnsureFontAwesome() {
    if (!document.querySelector('link[href*="font-awesome"], link[href*="fontawesome"]')) {
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css";
      document.head.appendChild(link);
      console.log("[LIBRARY]", "Font Awesome injected");
    }
  }

  function rrMakeBadge(iconClass, labelText) {
    const badge = document.createElement("span");
    badge.style.display = "inline-flex";
    badge.style.alignItems = "center";
    badge.style.gap = "6px";
    badge.style.padding = "6px 10px";
    badge.style.border = "1px solid rgba(92, 201, 59, 0.7)";
    badge.style.borderRadius = "999px";
    badge.style.background = "#1f1f1f";
    badge.style.color = "#dedede";
    badge.style.fontSize = "14px";
    badge.style.lineHeight = "1";

    const icon = document.createElement("i");
    icon.className = iconClass;

    const text = document.createElement("span");
    text.textContent = labelText;

    badge.appendChild(icon);
    badge.appendChild(text);
    return badge;
  }

  function rrGetInterfaceBadges(game) {
    const badges = [];
    const iface = String(game.interface || "").toLowerCase();

    if (iface === "touch" || iface === "touch-keyboard") {
      badges.push({ icon: "fa-solid fa-hand", text: "Touch" });
    }

    if (iface === "keyboard" || iface === "touch-keyboard") {
      badges.push({ icon: "fa-solid fa-computer-mouse", text: "Keyboard" });
    }

    if (game.rTouchMode) {
      badges.push({ icon: "fa-solid fa-hand-sparkles", text: "R-Touch" });
    }

    return badges;
  }

  function rrBuildBadgesRow(game) {
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.flexWrap = "wrap";
    row.style.gap = "8px";
    row.style.marginTop = "10px";

    const badges = rrGetInterfaceBadges(game);
    for (const item of badges) {
      row.appendChild(rrMakeBadge(item.icon, item.text));
    }

    return row;
  }

  function rrEnsureGameInfoModal() {
    if (document.getElementById("rr-game-info-modal")) return;

    const modal = document.createElement("div");
    modal.id = "rr-game-info-modal";
    modal.style.position = "fixed";
    modal.style.inset = "0";
    modal.style.width = "100vw";
    modal.style.height = "100vh";
    modal.style.display = "none";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.background = "rgba(0, 0, 0, 0.55)";
    modal.style.zIndex = "99999";
    modal.style.padding = "18px";
    modal.style.boxSizing = "border-box";
    modal.style.overflow = "auto";

    const panel = document.createElement("div");
    panel.style.width = "min(980px, 96vw)";
    panel.style.maxHeight = "86vh";
    panel.style.overflow = "auto";
    panel.style.background = "#2a2a2a";
    panel.style.color = "#dedede";
    panel.style.border = "2px solid #5cc93b";
    panel.style.boxShadow = "4px 4px #5cc93b";
    panel.style.borderRadius = "14px";
    panel.style.padding = "18px";
    panel.style.boxSizing = "border-box";
    panel.style.position = "relative";
    panel.style.display = "flex";
    panel.style.flexDirection = "column";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.style.position = "absolute";
    closeBtn.style.top = "12px";
    closeBtn.style.right = "14px";
    closeBtn.style.width = "44px";
    closeBtn.style.height = "44px";
    closeBtn.style.border = "none";
    closeBtn.style.borderRadius = "10px";
    closeBtn.style.background = "#5cc93b";
    closeBtn.style.color = "#2a2a2a";
    closeBtn.style.fontSize = "28px";
    closeBtn.style.lineHeight = "44px";
    closeBtn.style.cursor = "pointer";
    closeBtn.style.fontFamily = "inherit";
    closeBtn.style.zIndex = "2";

    const body = document.createElement("div");
    body.id = "rr-game-info-body";
    body.style.display = "flex";
    body.style.flex = "1 1 auto";
    body.style.flexWrap = "wrap";
    body.style.gap = "18px";
    body.style.alignItems = "stretch";
    body.style.marginTop = "14px";
    body.style.minHeight = "0";

    const left = document.createElement("div");
    left.style.flex = "1 1 340px";
    left.style.display = "flex";
    left.style.alignItems = "center";
    left.style.justifyContent = "center";
    left.style.minHeight = "0";

    const img = document.createElement("img");
    img.id = "rr-game-info-image";
    img.style.width = "100%";
    img.style.maxWidth = "520px";
    img.style.maxHeight = "80vh";
    img.style.aspectRatio = "1 / 1";
    img.style.objectFit = "cover";
    img.style.borderRadius = "12px";
    img.style.border = "2px solid #5cc93b";
    img.style.boxShadow = "4px 4px #5cc93b";
    img.alt = "";

    left.appendChild(img);

    const right = document.createElement("div");
    right.style.flex = "1 1 420px";
    right.style.display = "flex";
    right.style.flexDirection = "column";
    right.style.gap = "12px";
    right.style.minWidth = "280px";
    right.style.minHeight = "0";

    const title = document.createElement("div");
    title.id = "rr-game-info-title";
    title.style.fontSize = "34px";
    title.style.fontWeight = "bold";
    title.style.lineHeight = "1.1";

    const tagsWrap = document.createElement("div");
    tagsWrap.style.display = "flex";
    tagsWrap.style.flexDirection = "column";
    tagsWrap.style.gap = "8px";

    const tagsLabel = document.createElement("div");
    tagsLabel.textContent = "Tags:";
    tagsLabel.style.fontWeight = "bold";
    tagsLabel.style.fontSize = "18px";

    const tags = document.createElement("div");
    tags.id = "rr-game-info-tags";
    tags.style.display = "flex";
    tags.style.flexWrap = "wrap";
    tags.style.gap = "8px";

    tagsWrap.appendChild(tagsLabel);
    tagsWrap.appendChild(tags);

    const supportsWrap = document.createElement("div");
    supportsWrap.style.display = "flex";
    supportsWrap.style.flexDirection = "column";
    supportsWrap.style.gap = "8px";

    const supportsLabel = document.createElement("div");
    supportsLabel.textContent = "Supports:";
    supportsLabel.style.fontWeight = "bold";
    supportsLabel.style.fontSize = "18px";

    const badges = document.createElement("div");
    badges.id = "rr-game-info-badges";

    supportsWrap.appendChild(supportsLabel);
    supportsWrap.appendChild(badges);

    const desc = document.createElement("div");
    desc.id = "rr-game-info-desc";
    desc.style.fontSize = "17px";
    desc.style.lineHeight = "1.5";

    const launchBtn = document.createElement("button");
    launchBtn.type = "button";
    launchBtn.id = "rr-game-info-launch";
    launchBtn.textContent = "Launch";
    launchBtn.style.marginTop = "8px";
    launchBtn.style.padding = "12px 18px";
    launchBtn.style.border = "2px solid #5cc93b";
    launchBtn.style.borderRadius = "10px";
    launchBtn.style.background = "#5cc93b";
    launchBtn.style.color = "#2a2a2a";
    launchBtn.style.fontSize = "18px";
    launchBtn.style.fontWeight = "bold";
    launchBtn.style.cursor = "pointer";
    launchBtn.style.fontFamily = "inherit";
    launchBtn.style.alignSelf = "flex-start";

    right.appendChild(title);
    right.appendChild(tagsWrap);
    right.appendChild(supportsWrap);
    right.appendChild(desc);
    right.appendChild(launchBtn);

    panel.appendChild(closeBtn);
    panel.appendChild(body);
    body.appendChild(left);
    body.appendChild(right);

    modal.appendChild(panel);
    document.body.appendChild(modal);

    function closeModal() {
      modal.style.display = "none";
      document.body.style.overflow = "";
    }

    closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeModal();
    });
  }

  function rrOpenGameInfo(path, game) {
    const modal = document.getElementById("rr-game-info-modal");
    if (!modal) return;

    const img = document.getElementById("rr-game-info-image");
    const title = document.getElementById("rr-game-info-title");
    const tags = document.getElementById("rr-game-info-tags");
    const badges = document.getElementById("rr-game-info-badges");
    const desc = document.getElementById("rr-game-info-desc");
    const launchBtn = document.getElementById("rr-game-info-launch");

    if (img) {
      img.src = `${path}logo.png`;
      img.alt = game.name;
    }

    if (title) title.textContent = game.name;

    if (tags) {
      tags.innerHTML = "";
      for (const tag of Array.isArray(game.tags) ? game.tags : []) {
        const pill = document.createElement("span");
        pill.textContent = tag;
        pill.style.display = "inline-flex";
        pill.style.alignItems = "center";
        pill.style.padding = "6px 10px";
        pill.style.borderRadius = "999px";
        pill.style.background = "#1f1f1f";
        pill.style.border = "1px solid rgba(65, 147, 201, 0.7)";
        pill.style.color = "#dedede";
        tags.appendChild(pill);
      }
    }

    if (badges) {
      badges.innerHTML = "";
      const row = rrBuildBadgesRow(game);
      badges.appendChild(row);
    }

    if (desc) desc.textContent = game.description || "";

    if (launchBtn) {
      launchBtn.onclick = () => {
        window.location.href = path;
      };
    }

    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
    console.log("[LIBRARY]", "opened game info:", game.name, path);
  }

  function injectHeadTags() {
    log("injecting shared head tags...");

    rrEnsureFontAwesome();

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
    const card = document.createElement("button");
    card.type = "button";
    card.className = "game-thumbnail";
    card.style.background = "transparent";
    card.style.border = "none";
    card.style.padding = "0";
    card.style.textAlign = "left";
    card.style.cursor = "pointer";
    card.style.width = "200px";
    card.style.color = "#5cc93b";

    card.dataset.path = path;
    card.dataset.name = String(game.name || "").toLowerCase();
    card.dataset.tags = Array.isArray(game.tags) ? game.tags.join(" ") : "";
    card.dataset.umamiEvent = String(game.name || "").replace(/\s+/g, "-");

    const img = document.createElement("img");
    img.className = "game-thumbnail";
    img.src = `${path}logo.png`;
    img.alt = game.name;
    img.loading = "lazy";

    const titleRow = document.createElement("div");
    titleRow.style.display = "flex";
    titleRow.style.alignItems = "center";
    titleRow.style.justifyContent = "center";
    titleRow.style.gap = "8px";
    titleRow.style.marginTop = "8px";
    titleRow.style.color = "#5cc93b";
    titleRow.style.fontWeight = "bold";
    titleRow.style.fontSize = "16px";
    titleRow.style.flexWrap = "wrap";

    const title = document.createElement("span");
    title.textContent = game.name;
    title.style.color = "#5cc93b";
    title.style.fontWeight = "bold";

    titleRow.appendChild(title);

    const badges = rrGetInterfaceBadges(game);
    for (const item of badges) {
      const icon = document.createElement("i");
      icon.className = item.icon;
      icon.style.fontSize = "16px";
      titleRow.appendChild(icon);
    }

    card.appendChild(img);
    card.appendChild(titleRow);

    card.addEventListener("click", () => {
      rrOpenGameInfo(path, game);
    });

    return card;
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

  function rrGetPlayStateSnapshot() {
    const raw = localStorage.getItem("rr_play_state");
    log("[GAMEROW]", "rr_play_state raw present:", !!raw, "length:", raw ? raw.length : 0);

    try {
      const parsed = JSON.parse(raw || "{}") || {};
      const logs = Array.isArray(parsed.logs) ? parsed.logs : [];
      log("[GAMEROW]", "rr_play_state parsed", {
        hasActiveSession: !!parsed.activeSession,
        totalPlays: parsed.totalPlays || 0,
        logs: logs.length,
        pendingEvents: Array.isArray(parsed.pendingEvents) ? parsed.pendingEvents.length : 0
      });
      return parsed;
    } catch (e) {
      warn("[GAMEROW]", "failed to parse rr_play_state:", e);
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

  function rrGetRecentGames(limit = 10) {
    const state = rrGetPlayStateSnapshot();
    const logs = Array.isArray(state.logs) ? state.logs : [];

    const recent = [];
    const seenPaths = new Set();

    console.log("[GAMEROW]", "recent logs found:", logs.length);

    for (const entry of logs) {
      const parsed = parseStoredLogEntry(entry);
      const found = findGameByNameOrPath(parsed.game, parsed.path);
      console.log(
        "[GAMEROW]",
        "entry:",
        parsed.game || parsed.text || "(blank)",
        "path:",
        parsed.path || "(none)",
        "found:",
        !!found
      );

      if (!found) continue;
      if (seenPaths.has(found.path)) continue;

      seenPaths.add(found.path);
      recent.push(found);

      if (recent.length >= limit) break;
    }

    console.log("[GAMEROW]", "recent games ready:", recent.length);
    return recent;
  }

  function rrUniqueByPath(items) {
    const out = [];
    const seen = new Set();
    for (const item of items) {
      if (!item || !item.path || seen.has(item.path)) continue;
      seen.add(item.path);
      out.push(item);
    }
    return out;
  }

  function rrHashString(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function rrHash01(str) {
    return rrHashString(str) / 4294967295;
  }

  function rrClamp(n, min, max) {
    return Math.max(min, Math.min(max, n));
  }

  function rrGetProfilePrefs() {
    let favoriteTags = [];
    try {
      const raw = localStorage.getItem("rr_preferences");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.favoriteTags)) favoriteTags = parsed.favoriteTags;
      }
    } catch {
      favoriteTags = [];
    }

    const gender = String(localStorage.getItem("rr_profile_gender") || "unspecified").trim().toLowerCase();
    return {
      gender: gender === "male" || gender === "female" ? gender : "unspecified",
      favoriteTags: favoriteTags.map(t => String(t).trim()).filter(Boolean)
    };
  }

  function rrBuildTasteProfile() {
    const prefs = rrGetProfilePrefs();
    const playState = rrGetPlayStateSnapshot();
    const logs = Array.isArray(playState.logs) ? playState.logs : [];

    const gamePlayCounts = new Map();
    const tagScores = new Map();
    const recentUnique = rrGetRecentGames(10);
    const recentPaths = new Set(recentUnique.map(x => x.path));

    for (let i = 0; i < logs.length; i++) {
      const parsed = parseStoredLogEntry(logs[i]);
      const found = findGameByNameOrPath(parsed.game, parsed.path);
      if (!found) continue;

      const recencyWeight = logs.length > 1 ? 1 + ((logs.length - i) / logs.length) : 1.5;
      gamePlayCounts.set(found.path, (gamePlayCounts.get(found.path) || 0) + 1);

      const tags = Array.isArray(found.game.tags) ? found.game.tags : [];
      for (const tag of tags) {
        if (!tag || String(tag).toLowerCase() === "latest") continue;
        tagScores.set(tag, (tagScores.get(tag) || 0) + recencyWeight);
      }
    }

    const topPlayedTags = Array.from(tagScores.entries())
      .sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]), undefined, { sensitivity: "base" }))
      .map(([tag]) => tag);

    const seedBase = [
      prefs.gender,
      prefs.favoriteTags.join("|"),
      logs.slice(0, 10).map(x => parseStoredLogEntry(x).game).join("|")
    ].join("::");

    console.log("[GAMEROW]", "taste profile built", {
      gender: prefs.gender,
      favoriteTags: prefs.favoriteTags.length,
      logs: logs.length,
      topPlayedTags: topPlayedTags.slice(0, 5)
    });

    return {
      gender: prefs.gender,
      favoriteTags: prefs.favoriteTags,
      gamePlayCounts,
      tagScores,
      topPlayedTags,
      recentPaths,
      seedBase
    };
  }

  function rrScoreGameForYou(path, game, taste) {
    const tags = Array.isArray(game.tags) ? game.tags : [];
    const favTags = new Set(taste.favoriteTags.map(t => t.trim()));
    const recentPenalty = taste.recentPaths.has(path) ? -4 : 0;
    const playedCount = taste.gamePlayCounts.get(path) || 0;

    let score = 0;

    for (const tag of tags) {
      const cleanTag = String(tag || "").trim();
      if (!cleanTag || cleanTag.toLowerCase() === "latest") continue;

      if (favTags.has(cleanTag)) score += 6;
      if (taste.tagScores.has(cleanTag)) score += taste.tagScores.get(cleanTag) * 1.15;
      if (taste.topPlayedTags[0] === cleanTag) score += 2.5;
      if (taste.topPlayedTags[1] === cleanTag) score += 1.5;
      if (taste.topPlayedTags[2] === cleanTag) score += 1;
    }

    if (playedCount > 0) score += 2 + Math.min(playedCount, 3) * 0.5;

    const genderSeed = rrHash01(`${taste.gender}|${path}|${game.name}`);
    score += genderSeed * 0.35;

    score += recentPenalty;

    return score;
  }

  function rrScoreTag(tag, games, taste) {
    const cleanTag = String(tag || "").trim();
    let score = 0;

    if (!cleanTag) return -9999;

    if (taste.favoriteTags.includes(cleanTag)) score += 10;
    if (taste.tagScores.has(cleanTag)) score += taste.tagScores.get(cleanTag) * 2.1;

    const rowWeight = cleanTag.toLowerCase() === "latest" ? -1000 : 0;
    score += rowWeight;

    for (const game of games) {
      const gameScore = rrScoreGameForYou(game.path, game.game, taste);
      score += Math.max(0, gameScore * 0.08);
    }

    score += rrHash01(`${taste.seedBase}|tag|${cleanTag}`) * 0.5;
    return score;
  }

  function rrPickForYouGames(taste, limit = 15) {
    const entries = Object.entries(GAME_CATALOG)
      .filter(([, game]) => Array.isArray(game.tags) && game.tags.some(tag => String(tag).toLowerCase() !== "latest"));

    const scored = entries
      .map(([path, game]) => ({
        path,
        game,
        score: rrScoreGameForYou(path, game, taste)
      }))
      .sort((a, b) => b.score - a.score || String(a.game.name).localeCompare(String(b.game.name), undefined, { sensitivity: "base" }));

    const coreCount = rrClamp(limit - 2, 1, limit);
    const core = scored.slice(0, coreCount);

    const explorePool = scored
      .filter(item => !core.some(c => c.path === item.path))
      .filter(item => {
        const tags = Array.isArray(item.game.tags) ? item.game.tags : [];
        const hasNewTag = tags.some(tag => !taste.favoriteTags.includes(tag) && !taste.topPlayedTags.slice(0, 5).includes(tag));
        return hasNewTag;
      })
      .sort((a, b) => {
        const noveltyA = (a.game.tags || []).filter(t => !taste.favoriteTags.includes(t)).length;
        const noveltyB = (b.game.tags || []).filter(t => !taste.favoriteTags.includes(t)).length;
        return noveltyB - noveltyA || a.score - b.score || rrHash01(`${taste.seedBase}|explore|${a.path}`) - rrHash01(`${taste.seedBase}|explore|${b.path}`);
      });

    const explorations = explorePool.slice(0, 2);
    let result = rrUniqueByPath([...core, ...explorations]);

    if (result.length < limit) {
      for (const item of scored) {
        if (result.some(x => x.path === item.path)) continue;
        result.push(item);
        if (result.length >= limit) break;
      }
    }

    result = result.slice(0, limit);

    console.log("[GAMEROW]", "for you built", {
      limit,
      core: core.length,
      explore: explorations.length,
      result: result.length
    });

    return result.map(item => ({ path: item.path, game: item.game }));
  }

  function rrGetAllTags() {
    const tags = new Set();
    for (const game of Object.values(GAME_CATALOG)) {
      if (!game || !Array.isArray(game.tags)) continue;
      for (const tag of game.tags) {
        const clean = String(tag || "").trim();
        if (!clean) continue;
        if (clean.toLowerCase() === "latest") continue;
        tags.add(clean);
      }
    }
    return Array.from(tags).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }

  function rrBuildTagRowData(taste) {
    const allTags = rrGetAllTags();

    const rankedTags = allTags
      .map(tag => {
        const games = Object.entries(GAME_CATALOG)
          .filter(([, game]) => Array.isArray(game.tags) && game.tags.includes(tag))
          .map(([path, game]) => ({ path, game }));
        return {
          tag,
          score: rrScoreTag(tag, games, taste),
          games
        };
      })
      .sort((a, b) => b.score - a.score || String(a.tag).localeCompare(String(b.tag), undefined, { sensitivity: "base" }));

    const usedPaths = new Set();
    const rows = [];

    for (const tagRow of rankedTags) {
      const games = tagRow.games
        .map(item => ({
          ...item,
          score: rrScoreGameForYou(item.path, item.game, taste) + rrHash01(`${taste.seedBase}|tag|${tagRow.tag}|${item.path}`) * 0.4
        }))
        .sort((a, b) => b.score - a.score || String(a.game.name).localeCompare(String(b.game.name), undefined, { sensitivity: "base" }));

      const selected = [];

      for (const item of games) {
        if (selected.length >= 25) break;
        if (usedPaths.has(item.path)) continue;
        selected.push(item);
        usedPaths.add(item.path);
      }

      if (selected.length < 25) {
        for (const item of games) {
          if (selected.length >= 25) break;
          if (selected.some(x => x.path === item.path)) continue;
          selected.push(item);
        }
      }

      rows.push({
        tag: tagRow.tag,
        score: tagRow.score,
        games: selected.map(item => ({ path: item.path, game: item.game }))
      });
    }

    console.log("[GAMEROW]", "tag rows built:", rows.length);
    return rows;
  }

  function rrTitleCase(str) {
    return String(str || "")
      .split(/[\s_-]+/g)
      .filter(Boolean)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }

  function rrMakeCardScroller(cards) {
    const track = document.createElement("div");
    track.style.display = "flex";
    track.style.gap = "14px";
    track.style.overflowX = "auto";
    track.style.overflowY = "hidden";
    track.style.padding = "6px 2px 8px";
    track.style.scrollBehavior = "smooth";
    track.style.width = "100%";
    track.style.boxSizing = "border-box";
    track.style.webkitOverflowScrolling = "touch";

    for (const card of cards) {
      const wrapper = document.createElement("div");
      wrapper.style.flex = "0 0 auto";
      wrapper.appendChild(card);
      track.appendChild(wrapper);
    }

    return track;
  }

  function rrMakeRow(title, cards, emptyText) {
    const section = document.createElement("section");
    section.style.width = "100%";
    section.style.margin = "12px 0";
    section.style.textAlign = "left";

    const h2 = document.createElement("h2");
    h2.textContent = title;
    h2.style.margin = "0 0 8px";
    section.appendChild(h2);

    if (!cards.length) {
      const p = document.createElement("p");
      p.textContent = emptyText;
      p.style.margin = "0";
      section.appendChild(p);
      return section;
    }

    section.appendChild(rrMakeCardScroller(cards));
    return section;
  }

  function rrBuildHomepageShell() {
    rrEnsureFontAwesome();
    rrEnsureGameInfoModal();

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

  const HOME_STATE = {
    visibleTagRows: 5,
    maxTagRows: 25,
    tagRowsPerLoad: 5
  };

  function rrRenderMainView() {
    const ui = rrBuildHomepageShell();
    if (!ui) return;

    const mainView = ui.mainView || document.getElementById("rr-main-view");
    if (!mainView) {
      console.log("[GAMEROW]", "main view missing");
      return;
    }

    mainView.innerHTML = "";

    const taste = rrBuildTasteProfile();

    const latestCards = Object.entries(GAME_CATALOG)
      .filter(([, game]) => Array.isArray(game.tags) && game.tags.some(tag => String(tag).toLowerCase() === "latest"))
      .sort((a, b) => String(a[1].name || "").localeCompare(String(b[1].name || ""), undefined, { sensitivity: "base" }))
      .map(([path, game]) => createGameCard(path, game));

    const recentCards = rrGetRecentGames(10).map(({ path, game }) => createGameCard(path, game));
    const forYouCards = rrPickForYouGames(taste, 15).map(({ path, game }) => createGameCard(path, game));

    const sectionList = [];

    sectionList.push(rrMakeRow("Latest Games", latestCards, "No Latest games marked yet."));
    sectionList.push(rrMakeRow("Recently Played", recentCards, "Play a game to see it here."));
    sectionList.push(rrMakeRow("For You", forYouCards, "Play more games to improve recommendations."));

    const tagRows = rrBuildTagRowData(taste);
    const visibleRows = tagRows.slice(0, HOME_STATE.visibleTagRows);

    for (const row of visibleRows) {
      sectionList.push(
        rrMakeRow(
          `${rrTitleCase(row.tag)} Games`,
          row.games.map(({ path, game }) => createGameCard(path, game)),
          `No ${rrTitleCase(row.tag)} games found.`
        )
      );
    }

    const moreWrap = document.createElement("div");
    moreWrap.style.width = "100%";
    moreWrap.style.display = "flex";
    moreWrap.style.justifyContent = "center";
    moreWrap.style.margin = "14px 0 4px";

    const canLoadMore = HOME_STATE.visibleTagRows < Math.min(HOME_STATE.maxTagRows, tagRows.length);
    if (canLoadMore) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = "Load More";
      btn.style.padding = "10px 16px";
      btn.style.border = "2px solid #5cc93b";
      btn.style.borderRadius = "8px";
      btn.style.background = "#2a2a2a";
      btn.style.color = "#dedede";
      btn.style.cursor = "pointer";
      btn.style.fontFamily = "inherit";

      btn.addEventListener("click", () => {
        HOME_STATE.visibleTagRows = Math.min(
          HOME_STATE.visibleTagRows + HOME_STATE.tagRowsPerLoad,
          HOME_STATE.maxTagRows,
          tagRows.length
        );
        rrRenderMainView();
        console.log("[GAMEROW]", "load more clicked, visibleTagRows =", HOME_STATE.visibleTagRows);
      });

      moreWrap.appendChild(btn);
    }

    for (const section of sectionList) {
      mainView.appendChild(section);
    }

    if (canLoadMore) {
      mainView.appendChild(moreWrap);
    }

    console.log("[GAMEROW]", "rendered main view", {
      latest: latestCards.length,
      recent: recentCards.length,
      forYou: forYouCards.length,
      tagRowsShown: visibleRows.length,
      totalTagRows: tagRows.length
    });
  }

  function rrRenderLibraryView() {
    console.log("[LIBRARY]", "renderLibraryView start");

    const ui = rrBuildHomepageShell();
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

  function rrInitHomepage() {
    console.log("[LIBRARY]", "homepage init start", {
      path: window.location.pathname,
      readyState: document.readyState
    });

    rrBuildHomepageShell();
    rrRenderMainView();
    rrRenderLibraryView();

    console.log("[LIBRARY]", "homepage init finished");
  }

  function rrRefreshHomeIfNeeded() {
    if (!isHomePage()) return;
    console.log("[LIBRARY]", "refresh requested");
    rrRenderMainView();
    rrRenderLibraryView();
  }

  window.addEventListener("pageshow", rrRefreshHomeIfNeeded);
  window.addEventListener("focus", rrRefreshHomeIfNeeded);
  window.addEventListener("storage", (e) => {
    if (["rr_play_state", "rr_preferences", "rr_profile_gender", "rr_profile_signature"].includes(e.key)) {
      console.log("[LIBRARY]", "storage event hit:", e.key);
      rrRefreshHomeIfNeeded();
    }
  });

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

  function rrApplyGamePlay(game) {
    if (!game) return;
    if (window.RRPlay && typeof window.RRPlay.startGame === "function") {
      log("[GAMEROW]", "calling RRPlay.startGame for", game.name);
      window.RRPlay.startGame({
        path: normalizePath(window.location.pathname),
        name: game.name,
        interface: game.interface || "",
        rTouchMode: game.rTouchMode || null
      });
      log("play session started for:", game.name);
    } else {
      warn("RRPlay not ready yet");
    }
  }

  function initGamePage() {
    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("no game data found for this path. nothing injected.");
      return;
    }

    injectHeadTags();
    updateHeadForGame(game);
    injectScripts(game).then(() => {
      rrApplyGamePlay(game);
      log("game page init finished successfully");
    }).catch(e => err("injectScripts failed:", e));
  }

  function init() {
    log("init started");
    log("document.readyState =", document.readyState);

    const home = isHomePage();
    console.log("[LIBRARY]", "isHomePage =", home);

    if (home) {
      rrInitHomepage();
      return;
    }

    initGamePage();
  }

  if (document.readyState === "loading") {
    log("waiting for domcontentloaded...");
    document.addEventListener("DOMContentLoaded", () => {
      init();
    });
  } else {
    init();
  }
})();
