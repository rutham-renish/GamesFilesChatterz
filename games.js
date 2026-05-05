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
      description: "the classic 2048 number merging game on the rr web.",
      tags: ["puzzle", "merge", "latest"],
      rTouchMode: null,
      interface: "touch-keyboard"
    }

    // Example for future games:
    // "/games/hover-racer-drive/": {
    //   name: "Hover Racer Drive",
    //   description: "a fast keyboard racing game.",
    //   tags: ["racing", "driving", "fast", "boys", "latest"],
    //   rTouchMode: "left-right",
    //   interface: "keyboard"
    // }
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
    '<script defer src="https://cloud.umami.is/script.js" data-website-id="f493113c-eb84-4958-809a-c84a5c898bf5"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>',
    '<script type="text/javascript" src="/script.js"></script>',
    '<script src="/rtouch.js"></script>'
  ];

  function normalizePath(pathname) {
    let path = String(pathname || "/");
    path = path.replace(/index\.html$/i, "");
    if (!path.endsWith("/")) path += "/";
    return path;
  }

  function getGameDataForCurrentPage() {
    const currentPath = normalizePath(window.location.pathname);
    log("Current path:", currentPath);
    return GAME_CATALOG[currentPath] || null;
  }

  function ensureMeta(name) {
    let meta = document.querySelector(`meta[name="${name}"]`);
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = name;
      document.head.appendChild(meta);
      log(`Created meta[name="${name}"]`);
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
    log("Injecting shared head tags...");

    if (!document.getElementById("favicon")) {
      setOrCreateTag("link", {
        id: "favicon",
        rel: "icon",
        type: "image/x-icon",
        href: "/logos/RRlogo12.png"
      });
      log("Added favicon");
    } else {
      log("Favicon already exists");
    }

    if (!document.querySelector('link[rel="shortcut icon"]')) {
      setOrCreateTag("link", {
        rel: "shortcut icon",
        href: "/logos/RRlogo12.png",
        type: "image/x-icon"
      });
      log("Added shortcut icon");
    } else {
      log("Shortcut icon already exists");
    }

    if (!document.querySelector('meta[name="author"]')) {
      setOrCreateTag("meta", { name: "author", content: "Rutham Renish" });
      log("Added author meta");
    } else {
      log("Author meta already exists");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
      log("Added apple-mobile-web-app-capable");
    } else {
      log("apple-mobile-web-app-capable already exists");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" });
      log("Added status bar style");
    } else {
      log("Status bar style already exists");
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      setOrCreateTag("meta", { name: "theme-color", content: "#2a2a2a" });
      log("Added theme-color");
    } else {
      log("theme-color already exists");
    }

    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      setOrCreateTag("link", { rel: "apple-touch-icon", href: "/logos/RRlogo11.jpg" });
      log("Added apple-touch-icon");
    } else {
      log("apple-touch-icon already exists");
    }

    if (!document.querySelector('link[rel="apple-touch-startup-image"]')) {
      setOrCreateTag("link", { rel: "apple-touch-startup-image", href: "/logos/RRlogo12.png" });
      log("Added apple-touch-startup-image");
    } else {
      log("apple-touch-startup-image already exists");
    }

    log("Head tag injection complete");
  }

  function injectScriptTagFromHTML(html, index) {
    const temp = document.createElement("div");
    temp.innerHTML = html.trim();
    const original = temp.firstElementChild;

    if (!original || original.tagName.toLowerCase() !== "script") {
      warn(`Tag #${index} is not a script tag`, html);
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
      log(`Script already exists, skipping #${index}:`, src);
      return Promise.resolve();
    }

    const script = document.createElement("script");
    for (const attr of original.attributes) {
      script.setAttribute(attr.name, attr.value);
    }

    return new Promise(resolve => {
      script.addEventListener("load", () => {
        log(`Loaded script #${index}:`, src || "[inline script]");
        resolve();
      });

      script.addEventListener("error", (e) => {
        err(`Failed script #${index}:`, src || "[inline script]", e);
        resolve();
      });

      document.body.appendChild(script);
      log(`Appended script #${index}:`, src || "[inline script]");
    });
  }

  async function injectScriptTags(game) {
    log("Injecting shared script tags...");
    log("Before injection, scripts on page:", document.scripts.length);

    for (let i = 0; i < RR_SCRIPT_TAGS.length; i++) {
      await injectScriptTagFromHTML(RR_SCRIPT_TAGS[i], i + 1);
    }

    if (game && game.rTouchMode) {
      const rTouchSrc = `/rtouch/${game.rTouchMode}.js`;
      const exists = Array.from(document.scripts).some(s => {
        try {
          return new URL(s.src).href === new URL(rTouchSrc, document.baseURI).href;
        } catch {
          return false;
        }
      });

      if (!exists) {
        log("Injecting per-game R-Touch script:", rTouchSrc);

        await new Promise(resolve => {
          const s = document.createElement("script");
          s.src = rTouchSrc;
          s.addEventListener("load", () => {
            log("Loaded per-game R-Touch script:", rTouchSrc);
            resolve();
          });
          s.addEventListener("error", (e) => {
            err("Failed per-game R-Touch script:", rTouchSrc, e);
            resolve();
          });
          document.body.appendChild(s);
        });
      } else {
        log("Per-game R-Touch script already exists, skipping:", rTouchSrc);
      }
    } else {
      log("No per-game R-Touch script needed");
    }

    log("After injection, scripts on page:", document.scripts.length);
    log("Script tag injection complete");
  }

  function updateHeadForGame(game) {
    if (!game) return;

    log("Updating page-specific head fields for:", game.name);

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

    log("Title set to:", document.title);
    log("Description set to:", descriptionMeta.content);
    log("Keywords set to:", keywordsMeta.content);
  }

  async function init() {
    log("Init started");
    log("document.readyState =", document.readyState);

    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("No game data found for this path. Nothing injected.");
      return;
    }

    injectHeadTags();
    updateHeadForGame(game);
    await injectScriptTags(game);

    log("Init finished successfully");
  }

  if (document.readyState === "loading") {
    log("Waiting for DOMContentLoaded...");
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init().catch(e => err("Init failed:", e));
  }
})();
