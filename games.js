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

  // Load Firebase first, then your normal site script that handles auth/login.
  const PRE_AUTH_SCRIPT_TAGS = [
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>',
    '<script type="text/javascript" src="/script.js"></script>'
  ];

  // Only load these after auth is confirmed.
  const POST_AUTH_SCRIPT_TAGS = [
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

  async function injectScriptTagFromHTML(html, index, parent = document.body) {
    const temp = document.createElement("div");
    temp.innerHTML = html.trim();
    const original = temp.firstElementChild;

    if (!original || original.tagName.toLowerCase() !== "script") {
      warn(`tag #${index} is not a script tag`, html);
      return false;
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
      return true;
    }

    return await new Promise(resolve => {
      const script = document.createElement("script");
      for (const attr of original.attributes) {
        script.setAttribute(attr.name, attr.value);
      }

      script.addEventListener("load", () => {
        print(`loaded script #${index}:`, src || "[inline script]");
        resolve(true);
      });

      script.addEventListener("error", (e) => {
        err(`failed script #${index}:`, src || "[inline script]", e);
        resolve(false);
      });

      parent.appendChild(script);
      print(`appended script #${index}:`, src || "[inline script]");
    });
  }

  async function injectPreAuthScripts() {
    print("injecting pre-auth scripts...");
    print("before pre-auth injection, scripts on page:", document.scripts.length);

    for (let i = 0; i < PRE_AUTH_SCRIPT_TAGS.length; i++) {
      await injectScriptTagFromHTML(PRE_AUTH_SCRIPT_TAGS[i], i + 1, document.body);
    }

    print("after pre-auth injection, scripts on page:", document.scripts.length);
    print("pre-auth script injection complete");
  }

  async function injectPostAuthScripts() {
    print("injecting post-auth scripts...");
    print("before post-auth injection, scripts on page:", document.scripts.length);

    for (let i = 0; i < POST_AUTH_SCRIPT_TAGS.length; i++) {
      await injectScriptTagFromHTML(POST_AUTH_SCRIPT_TAGS[i], i + 1, document.body);
    }

    print("after post-auth injection, scripts on page:", document.scripts.length);
    print("post-auth script injection complete");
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
    }

    if (!document.querySelector('link[rel="shortcut icon"]')) {
      setOrCreateTag("link", {
        rel: "shortcut icon",
        href: "/logos/RRlogo12.png",
        type: "image/x-icon"
      });
      print("added shortcut icon");
    }

    if (!document.querySelector('meta[name="author"]')) {
      setOrCreateTag("meta", { name: "author", content: "Rutham Renish" });
      print("added author meta");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-capable"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-capable", content: "yes" });
      print("added apple-mobile-web-app-capable");
    }

    if (!document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]')) {
      setOrCreateTag("meta", { name: "apple-mobile-web-app-status-bar-style", content: "black-translucent" });
      print("added status bar style");
    }

    if (!document.querySelector('meta[name="theme-color"]')) {
      setOrCreateTag("meta", { name: "theme-color", content: "#2a2a2a" });
      print("added theme-color");
    }

    if (!document.querySelector('link[rel="apple-touch-icon"]')) {
      setOrCreateTag("link", { rel: "apple-touch-icon", href: "/logos/RRlogo11.jpg" });
      print("added apple-touch-icon");
    }

    if (!document.querySelector('link[rel="apple-touch-startup-image"]')) {
      setOrCreateTag("link", { rel: "apple-touch-startup-image", href: "/logos/RRlogo12.png" });
      print("added apple-touch-startup-image");
    }

    print("head tag injection complete");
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

  async function injectGameRTouchScript(game) {
    const rTouchSrc = getRTouchScriptSrc(game && game.rTouchMode);
    print("resolved rTouch script src:", rTouchSrc);

    if (!rTouchSrc) {
      print("no per-game rtouch script needed");
      return;
    }

    const exists = Array.from(document.scripts).some(s => {
      try {
        return new URL(s.src).href === new URL(rTouchSrc, document.baseURI).href;
      } catch {
        return false;
      }
    });

    print("rtouch script exists already?:", exists);

    if (exists) {
      print("per-game rtouch script already exists, skipping:", rTouchSrc);
      return;
    }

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
  }

  function waitForAuthReady(timeoutMs = 7000) {
    return new Promise(resolve => {
      if (!window.firebase || !firebase.auth) {
        warn("firebase auth not available yet");
        resolve(null);
        return;
      }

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

  async function init() {
    print("init started");
    print("document.readyState =", document.readyState);

    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("no game data found for this path. nothing injected.");
      return;
    }

    injectHeadTags();
    updateHeadForGame(game);

    await injectPreAuthScripts();

    const user = await waitForAuthReady(7000);
    print("auth result after wait:", user ? (user.email || user.uid) : "no user");

    if (!user) {
      const target = window.location.pathname + window.location.search + window.location.hash;
      const loginUrl = "/settings/login.html?redirect=" + encodeURIComponent(target);
      warn("no signed-in user, redirecting to login:", loginUrl);
      window.location.replace(loginUrl);
      return;
    }

    await injectPostAuthScripts();
    await injectGameRTouchScript(game);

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
