// games.js
(() => {
  "use strict";

  const DEBUG = true;

  function log(...args) {
    if (DEBUG) console.log("[games.js]", ...args);
  }

  function print(...args) {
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
    tags: ["puzzle", "merge"],
    rTouchMode: "d-pad",
    interface: "touch-keyboard"
  },
  "/games/basket-random/": {
    name: "Basket Random",
    description: "A fun and chaotic physics-based basketball game for one or two players.",
    tags: ["sports", "basketball", "2-player"],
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

  const PRE_AUTH_SCRIPT_TAGS = [
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>'
  ];

  const POST_AUTH_SCRIPT_TAGS = [
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>',
    '<script defer src="https://cloud.umami.is/script.js" data-website-id="f493113c-eb84-4958-809a-c84a5c898bf5"></script>',
    '<script type="text/javascript" src="/script.js"></script>',
    '<script src="/rtouch.js"></script>'
  ];

  const BLOCKER_ID = "rr-game-login-blocker";
  let accessAllowed = false;

  function normalizePath(pathname) {
    let path = String(pathname || "/");
    path = path.replace(/index\.html$/i, "");
    if (!path.endsWith("/")) path += "/";
    return path;
  }

  function getGameDataForCurrentPage() {
    const currentPath = normalizePath(window.location.pathname);
    print("current path:", currentPath);
    return GAME_CATALOG[currentPath] || null;
  }

  function ensureMeta(name) {
    let meta = document.querySelector(`meta[name="${name}"]`);
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = name;
      document.head.appendChild(meta);
      print(`created meta[name="${name}"]`);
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

  function installLoginBlocker() {
    if (document.getElementById(BLOCKER_ID)) return;

    const blocker = document.createElement("div");
    blocker.id = BLOCKER_ID;
    blocker.style.cssText = [
      "position:fixed",
      "inset:0",
      "z-index:2147483647",
      "background:rgba(0,0,0,0.92)",
      "display:flex",
      "align-items:center",
      "justify-content:center",
      "color:#fff",
      "font-family:Arial, sans-serif",
      "font-size:18px",
      "text-align:center",
      "padding:20px"
    ].join(";");

    blocker.innerHTML = "<div>please sign in to play</div>";
    document.documentElement.appendChild(blocker);

    const stop = (e) => {
      if (!accessAllowed) {
        e.preventDefault();
        e.stopImmediatePropagation();
        return false;
      }
    };

    window.addEventListener("keydown", stop, true);
    window.addEventListener("keyup", stop, true);
    window.addEventListener("keypress", stop, true);
    window.addEventListener("mousedown", stop, true);
    window.addEventListener("mouseup", stop, true);
    window.addEventListener("click", stop, true);
    window.addEventListener("touchstart", stop, true);
    window.addEventListener("touchend", stop, true);
    window.addEventListener("pointerdown", stop, true);
    window.addEventListener("pointerup", stop, true);

    print("login blocker installed");
  }

  function removeLoginBlocker() {
    const blocker = document.getElementById(BLOCKER_ID);
    if (blocker) blocker.remove();
    accessAllowed = true;
    print("login blocker removed");
  }

  async function waitForAuthUser(timeoutMs = 4000) {
    if (!window.firebase || !firebase.auth) {
      warn("firebase auth not available yet");
      return null;
    }

    return await new Promise(resolve => {
      let done = false;

      const finish = (user) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        unsubscribe();
        resolve(user || null);
      };

      const unsubscribe = firebase.auth().onAuthStateChanged(user => {
        print("auth state changed:", user ? (user.email || user.uid) : "no user");
        finish(user);
      });

      const timer = setTimeout(() => {
        warn("auth wait timed out");
        finish(firebase.auth().currentUser || null);
      }, timeoutMs);
    });
  }

  async function injectPreAuthScripts() {
    print("injecting pre-auth scripts...");
    for (let i = 0; i < PRE_AUTH_SCRIPT_TAGS.length; i++) {
      const html = PRE_AUTH_SCRIPT_TAGS[i];
      const temp = document.createElement("div");
      temp.innerHTML = html.trim();
      const original = temp.firstElementChild;
      if (!original || original.tagName.toLowerCase() !== "script") continue;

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
        print("pre-auth script already exists, skipping:", src);
        continue;
      }

      await new Promise(resolve => {
        const script = document.createElement("script");
        for (const attr of original.attributes) {
          script.setAttribute(attr.name, attr.value);
        }
        script.addEventListener("load", () => {
          print("loaded pre-auth script:", src || "[inline script]");
          resolve();
        });
        script.addEventListener("error", (e) => {
          err("failed pre-auth script:", src || "[inline script]", e);
          resolve();
        });
        document.body.appendChild(script);
        print("appended pre-auth script:", src || "[inline script]");
      });
    }
  }

  function updateHeadForGame(game) {
    if (!game) return;

    print("updating page-specific head fields for:", game.name);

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

    print("title set to:", document.title);
    print("description set to:", descriptionMeta.content);
    print("keywords set to:", keywordsMeta.content);
  }

  function injectHeadTags() {
    print("injecting shared head tags...");

    if (!document.getElementById("favicon")) {
      setOrCreateTag("link", {
        id: "favicon",
        rel: "icon",
        type: "image/x-icon",
        href: "/logos/RRlogo12.png"
      });
      print("added favicon");
    } else {
      print("favicon already exists");
    }

    if (!document.querySelector('link[rel="shortcut icon"]')) {
      setOrCreateTag("link", {
        rel: "shortcut icon",
        href: "/logos/RRlogo12.png",
        type: "image/x-icon"
      });
      print("added shortcut icon");
    } else {
      print("shortcut icon already exists");
    }

    if (!document.querySelector('meta[name="author"]')) {
      setOrCreateTag("meta", { name: "author", content: "Rutham Renish" });
      print("added author meta");
    } else {
      print("author meta already exists");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
      print("added apple-mobile-web-app-capable");
    } else {
      print("apple-mobile-web-app-capable already exists");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" });
      print("added status bar style");
    } else {
      print("status bar style already exists");
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      setOrCreateTag("meta", { name: "theme-color", content: "#2a2a2a" });
      print("added theme-color");
    } else {
      print("theme-color already exists");
    }

    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      setOrCreateTag("link", { rel: "apple-touch-icon", href: "/logos/RRlogo11.jpg" });
      print("added apple-touch-icon");
    } else {
      print("apple-touch-icon already exists");
    }

    if (!document.querySelector('link[rel="apple-touch-startup-image"]')) {
      setOrCreateTag("link", { rel: "apple-touch-startup-image", href: "/logos/RRlogo12.png" });
      print("added apple-touch-startup-image");
    } else {
      print("apple-touch-startup-image already exists");
    }

    print("head tag injection complete");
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
      print(`script already exists, skipping #${index}:`, src);
      return Promise.resolve();
    }

    const script = document.createElement("script");
    for (const attr of original.attributes) {
      script.setAttribute(attr.name, attr.value);
    }

    return new Promise(resolve => {
      script.addEventListener("load", () => {
        print(`loaded script #${index}:`, src || "[inline script]");
        resolve();
      });

      script.addEventListener("error", (e) => {
        err(`failed script #${index}:`, src || "[inline script]", e);
        resolve();
      });

      document.body.appendChild(script);
      print(`appended script #${index}:`, src || "[inline script]");
    });
  }

  function getRTouchScriptSrc(mode) {
    const clean = String(mode || "").trim().toLowerCase();
    print("rtouch mode raw:", mode, "clean:", clean);

    if (!clean) return null;

    if (clean === "left-right" || clean === "d-pad" || clean === "left-right-up") {
      return `/rtouch/${clean}.js`;
    }

    warn("unknown rTouchMode:", clean);
    return null;
  }

  async function injectPostAuthScripts(game) {
    print("injecting post-auth scripts...");
    print("before post-auth injection, scripts on page:", document.scripts.length);

    for (let i = 0; i < POST_AUTH_SCRIPT_TAGS.length; i++) {
      await injectScriptTagFromHTML(POST_AUTH_SCRIPT_TAGS[i], i + 1);
    }

    const rTouchSrc = getRTouchScriptSrc(game && game.rTouchMode);
    print("resolved rTouch script src:", rTouchSrc);

    if (rTouchSrc) {
      const exists = Array.from(document.scripts).some(s => {
        try {
          return new URL(s.src).href === new URL(rTouchSrc, document.baseURI).href;
        } catch {
          return false;
        }
      });

      print("rtouch script exists already?:", exists);

      if (!exists) {
        print("injecting per-game rtouch script:", rTouchSrc);

        await new Promise(resolve => {
          const s = document.createElement("script");
          s.src = rTouchSrc;
          s.async = false;

          s.addEventListener("load", () => {
            print("loaded per-game rtouch script:", rTouchSrc);
            resolve();
          });
          s.addEventListener("error", (e) => {
            err("failed per-game rtouch script:", rTouchSrc, e);
            resolve();
          });

          document.body.appendChild(s);
          print("appended per-game rtouch script:", rTouchSrc);
        });
      } else {
        print("per-game rtouch script already exists, skipping:", rTouchSrc);
      }
    } else {
      print("no per-game rtouch script needed");
    }

    print("after post-auth injection, scripts on page:", document.scripts.length);
    print("post-auth script injection complete");
  }

  async function init() {
    print("init started");
    print("document.readyState =", document.readyState);

    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("no game data found for this path. nothing injected.");
      return;
    }

    installLoginBlocker();
    await injectPreAuthScripts();

    const user = await waitForAuthUser(4000);
    if (!user) {
      const target = window.location.pathname + window.location.search + window.location.hash;
      const loginUrl = "/settings/login.html?redirect=" + encodeURIComponent(target);
      warn("no signed-in user, redirecting to login:", loginUrl);
      window.location.replace(loginUrl);
      return;
    }

    removeLoginBlocker();

    injectHeadTags();
    updateHeadForGame(game);
    await injectPostAuthScripts(game);

    print("init finished successfully");
  }

  if (document.readyState === "loading") {
    print("waiting for domcontentloaded...");
    document.addEventListener("DOMContentLoaded", () => {
      init().catch(e => err("init failed:", e));
    });
  } else {
    init().catch(e => err("init failed:", e));
  }
})();
