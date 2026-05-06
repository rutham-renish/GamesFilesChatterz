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
      tags: ["puzzle", "merge"],
      rTouchMode: "d-pad",
      interface: "touch-keyboard"
    }

    // paste your other games here later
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

  function normalizePath(pathname) {
    let path = String(pathname || "/");
    path = path.replace(/index\.html$/i, "");
    if (!path.endsWith("/")) path += "/";
    return path;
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
    } else {
      log("favicon already exists");
    }

    if (!document.querySelector('link[rel="shortcut icon"]')) {
      setOrCreateTag("link", {
        rel: "shortcut icon",
        href: "/logos/RRlogo12.png",
        type: "image/x-icon"
      });
      log("added shortcut icon");
    } else {
      log("shortcut icon already exists");
    }

    if (!document.querySelector('meta[name="author"]')) {
      setOrCreateTag("meta", { name: "author", content: "Rutham Renish" });
      log("added author meta");
    } else {
      log("author meta already exists");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
      log("added apple-mobile-web-app-capable");
    } else {
      log("apple-mobile-web-app-capable already exists");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" });
      log("added status bar style");
    } else {
      log("status bar style already exists");
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      setOrCreateTag("meta", { name: "theme-color", content: "#2a2a2a" });
      log("added theme-color");
    } else {
      log("theme-color already exists");
    }

    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      setOrCreateTag("link", { rel: "apple-touch-icon", href: "/logos/RRlogo11.jpg" });
      log("added apple-touch-icon");
    } else {
      log("apple-touch-icon already exists");
    }

    if (!document.querySelector('link[rel="apple-touch-startup-image"]')) {
      setOrCreateTag("link", { rel: "apple-touch-startup-image", href: "/logos/RRlogo12.png" });
      log("added apple-touch-startup-image");
    } else {
      log("apple-touch-startup-image already exists");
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

      script.addEventListener("error", (e) => {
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
          s.addEventListener("error", (e) => {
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

  async function init() {
    log("init started");
    log("document.readyState =", document.readyState);

    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("no game data found for this path. nothing injected.");
      return;
    }

    injectHeadTags();
    updateHeadForGame(game);
    await injectScripts(game);

    log("init finished successfully");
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
