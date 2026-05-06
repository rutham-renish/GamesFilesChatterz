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

  const PRE_AUTH_SCRIPT_TAGS = [
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-app.js"></script>',
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-auth.js"></script>'
  ];

  const POST_AUTH_SCRIPT_TAGS = [
    '<script src="https://www.gstatic.com/firebasejs/8.10.1/firebase-firestore.js"></script>',
    '<script defer src="https://cloud.umami.is/script.js" data-website-id="f493113c-eb84-4958-809a-c84a5c898bf5"></script>',
    '<script src="/rtouch.js"></script>'
  ];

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

  function setPageHidden(hidden) {
    document.documentElement.style.visibility = hidden ? "hidden" : "visible";
  }

  async function waitForAuthUser(timeoutMs = 6000) {
    if (!window.firebase || !firebase.auth) {
      warn("firebase auth not available yet");
      return null;
    }

    print("waiting for auth user...");
    print("current immediate user:", firebase.auth().currentUser ? (firebase.auth().currentUser.email || firebase.auth().currentUser.uid) : "none");

    return await new Promise(resolve => {
      let done = false;
      let sawNull = false;

      const finish = (user, reason) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try {
          unsubscribe();
        } catch (e) {
          warn("unsubscribe failed:", e);
        }
        print("auth wait finished:", reason, user ? (user.email || user.uid) : "no user");
        resolve(user || null);
      };

      const unsubscribe = firebase.auth().onAuthStateChanged(user => {
        print("onAuthStateChanged fired:", user ? (user.email || user.uid) : "null");
        if (user) {
          finish(user, "observer-user");
        } else {
          sawNull = true;
          print("observer returned null; waiting for timeout in case auth is still restoring");
        }
      });

      const timer = setTimeout(() => {
        const current = firebase.auth().currentUser || null;
        print("auth timeout hit. sawNull =", sawNull, "currentUser =", current ? (current.email || current.uid) : "none");
        finish(current, sawNull ? "timeout-after-null" : "timeout");
      }, timeoutMs);
    });
  }

  async function injectScriptsFromList(list, label) {
    print(`injecting ${label} scripts...`);

    for (let i = 0; i < list.length; i++) {
      const html = list[i];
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
        print(`${label} script already exists, skipping:`, src);
        continue;
      }

      await new Promise(resolve => {
        const script = document.createElement("script");
        for (const attr of original.attributes) {
          script.setAttribute(attr.name, attr.value);
        }

        script.addEventListener("load", () => {
          print(`loaded ${label} script:`, src || "[inline script]");
          resolve();
        });

        script.addEventListener("error", (e) => {
          err(`failed ${label} script:`, src || "[inline script]", e);
          resolve();
        });

        document.body.appendChild(script);
        print(`appended ${label} script:`, src || "[inline script]");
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

  async function injectRTouchMode(game) {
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

  async function init() {
    print("init started");
    print("document.readyState =", document.readyState);
    print("current location =", window.location.pathname + window.location.search + window.location.hash);

    const game = getGameDataForCurrentPage();
    if (!game) {
      warn("no game data found for this path. nothing injected.");
      return;
    }

    setPageHidden(true);

    injectHeadTags();
    updateHeadForGame(game);

    await injectScriptsFromList(PRE_AUTH_SCRIPT_TAGS, "pre-auth");

    const user = await waitForAuthUser(6000);

    print("auth result user =", user ? { uid: user.uid, email: user.email, verified: user.emailVerified } : null);

    if (!user) {
      const target = window.location.pathname + window.location.search + window.location.hash;
      const loginUrl = "/settings/login.html?redirect=" + encodeURIComponent(target);
      warn("no signed-in user, redirecting to login:", loginUrl);
      window.location.replace(loginUrl);
      return;
    }

    accessAllowed = true;
    setPageHidden(false);

    await injectScriptsFromList(POST_AUTH_SCRIPT_TAGS, "post-auth");
    await injectRTouchMode(game);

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
