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

  if (window.__rrGamesJsLoaded) {
    warn("games.js already loaded");
    return;
  }
  window.__rrGamesJsLoaded = true;

  const GAME_CATALOG = {
    "/games/2048/": {
      name: "2048",
      description: "the classic 2048 number merging game on the rr web.",
      tags: ["puzzle", "merge"],
      rTouchMode: "d-pad",
      interface: "touch-keyboard",
      gameScripts: [
        "./js/animframe_polyfill.js",
        "./js/hammer.min.js",
        "./js/keyboard_input_manager.js",
        "./js/html_actuator.js",
        "./js/grid.js",
        "./js/tile.js",
        "./js/ai.js",
        "./js/game_manager.js",
        "./js/application.js",
        "./js/main.js"
      ]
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
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>',
    '<script type="text/javascript" src="/script.js"></script>'
  ];

  const POST_AUTH_SCRIPT_TAGS = [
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

  async function waitForAuthUser(timeoutMs = 6000) {
    print("waiting for firebase auth user...");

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
        print("auth wait finished with user:", user ? (user.email || user.uid) : "null");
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

  async function injectScriptTagFromHTML(html, index) {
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

  async function injectScriptsSequentially(list, label) {
    print(`injecting ${label} scripts...`, list.length);
    for (let i = 0; i < list.length; i++) {
      await injectScriptTagFromHTML(list[i], i + 1);
    }
    print(`${label} scripts complete`);
  }

  async function injectGameScripts(game) {
    const scripts = Array.isArray(game && game.gameScripts) ? game.gameScripts : [];
    if (!scripts.length) {
      print("no game-specific scripts to inject");
      return;
    }

    print("injecting game-specific scripts...");
    for (let i = 0; i < scripts.length; i++) {
      const src = scripts[i];
      const exists = Array.from(document.scripts).some(s => {
        try {
          return new URL(s.src).href === new URL(src, document.baseURI).href;
        } catch {
          return false;
        }
      });

      if (exists) {
        print("game script already exists, skipping:", src);
        continue;
      }

      await new Promise(resolve => {
        const script = document.createElement("script");
        script.src = src;

        script.addEventListener("load", () => {
          print("loaded game script:", src);
          resolve();
        });

        script.addEventListener("error", (e) => {
          err("failed game script:", src, e);
          resolve();
        });

        document.body.appendChild(script);
        print("appended game script:", src);
      });
    }
    print("game-specific scripts complete");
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

    print("shared head tag injection complete");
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

  async function injectPreAuthScripts() {
    print("injecting pre-auth scripts...");
    await injectScriptsSequentially(PRE_AUTH_SCRIPT_TAGS, "pre-auth");
  }

  async function injectPostAuthScripts(game) {
    print("injecting post-auth scripts...");
    await injectScriptsSequentially(POST_AUTH_SCRIPT_TAGS, "post-auth");

    const rTouchSrc = getRTouchScriptSrc(game && game.rTouchMode);
    print("resolved rtouch script src:", rTouchSrc);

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

    print("post-auth injection complete");
  }

  async function init() {
    print("init started");
    print("document.readyState =", document.readyState);
    print("current href =", window.location.href);

    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("no game data found for this path. nothing injected.");
      return;
    }

    await injectPreAuthScripts();

    const user = await waitForAuthUser(6000);
    if (!user) {
      const target = window.location.pathname + window.location.search + window.location.hash;
      const loginUrl = "/settings/login.html?redirect=" + encodeURIComponent(target);
      warn("no signed-in user, redirecting to login:", loginUrl);
      window.location.replace(loginUrl);
      return;
    }

    print("signed in user confirmed:", user.email || user.uid);

    injectHeadTags();
    updateHeadForGame(game);
    await injectGameScripts(game);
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
