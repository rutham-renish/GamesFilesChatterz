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

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyB1OXqvU6bi9cp-aPs6AGNnCaTGwHtkuUs",
    authDomain: "therrweb.firebaseapp.com",
    projectId: "therrweb",
    storageBucket: "therrweb",
    messagingSenderId: "77162554401",
    appId: "1:77162554401:web:4462bfcbbee40167b9af60",
    measurementId: "G-WC9WXR0CY5"
  };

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

  function initFirebaseApp() {
    if (!window.firebase) {
      warn("firebase global not available yet");
      return false;
    }

    if (firebase.apps && firebase.apps.length) {
      log("firebase app already initialized");
      return true;
    }

    try {
      firebase.initializeApp(FIREBASE_CONFIG);
      log("firebase app initialized");
      return true;
    } catch (e) {
      err("firebase initializeApp failed:", e);
      return false;
    }
  }

  async function waitForAuthUser(timeoutMs = 6000) {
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
        try {
          unsubscribe();
        } catch (_) {}
        resolve(user || null);
      };

      const auth = firebase.auth();

      const unsubscribe = auth.onAuthStateChanged(user => {
        log("auth state changed:", user ? (user.email || user.uid) : "no user");
        finish(user);
      });

      const timer = setTimeout(() => {
        warn("auth wait timed out");
        finish(auth.currentUser || null);
      }, timeoutMs);
    });
  }

  async function injectScriptsSequentially(htmlList, label) {
    log(`injecting ${label} scripts...`);

    for (let i = 0; i < htmlList.length; i++) {
      const html = htmlList[i];
      const temp = document.createElement("div");
      temp.innerHTML = html.trim();
      const original = temp.firstElementChild;

      if (!original || original.tagName.toLowerCase() !== "script") {
        warn(`${label} item #${i + 1} is not a script tag`, html);
        continue;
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
        log(`${label} script already exists, skipping:`, src);
        continue;
      }

      await new Promise(resolve => {
        const script = document.createElement("script");
        for (const attr of original.attributes) {
          script.setAttribute(attr.name, attr.value);
        }

        script.addEventListener("load", () => {
          log(`loaded ${label} script:`, src || "[inline script]");
          resolve();
        });

        script.addEventListener("error", (e) => {
          err(`failed ${label} script:`, src || "[inline script]", e);
          resolve();
        });

        document.body.appendChild(script);
        log(`appended ${label} script:`, src || "[inline script]");
      });
    }
  }

  async function injectPreAuthScripts() {
    await injectScriptsSequentially(PRE_AUTH_SCRIPT_TAGS, "pre-auth");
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

  function getRTouchScriptSrc(mode) {
    const clean = String(mode || "").trim().toLowerCase();
    log("rtouch mode raw:", mode, "clean:", clean);

    if (!clean) return null;

    if (clean === "left-right" || clean === "d-pad" || clean === "left-right-up") {
      return `/rtouch/${clean}.js`;
    }

    warn("unknown rTouchMode:", clean);
    return null;
  }

  async function injectPostAuthScripts(game) {
    await injectScriptsSequentially(POST_AUTH_SCRIPT_TAGS, "post-auth");

    const rTouchSrc = getRTouchScriptSrc(game && game.rTouchMode);
    log("resolved rtouch script src:", rTouchSrc);

    if (!rTouchSrc) {
      log("no per-game rtouch script needed");
      return;
    }

    const exists = Array.from(document.scripts).some(s => {
      try {
        return new URL(s.src).href === new URL(rTouchSrc, document.baseURI).href;
      } catch {
        return false;
      }
    });

    log("rtouch script exists already?:", exists);

    if (exists) {
      log("per-game rtouch script already exists, skipping:", rTouchSrc);
      return;
    }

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

    if (!initFirebaseApp()) {
      err("firebase could not be initialized");
      return;
    }

    await injectPreAuthScripts();

    const user = await waitForAuthUser(6000);
    log("auth check result:", user ? (user.email || user.uid) : "no user");

    if (!user) {
      const target = window.location.pathname + window.location.search + window.location.hash;
      const loginUrl = "/settings/login.html?redirect=" + encodeURIComponent(target);
      warn("no signed-in user, redirecting to login:", loginUrl);
      window.location.replace(loginUrl);
      return;
    }

    log("signed in user allowed:", user.email || user.uid);

    await injectPostAuthScripts(game);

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
