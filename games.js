// games.js
(() => {
  "use strict";

  const GAME_CATALOG = {
    "/games/2048/": {
      name: "2048",
      description: "The classic 2048 number merging game on The RR Web.",
      tags: ["Puzzle", "Merge"]
    }
  };

  const SITE_KEYWORDS = ["R", "RR", "Games", "Fun", "Web"];

  // Shared RR head tags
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

  // Shared RR script tags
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
    return GAME_CATALOG[currentPath] || null;
  }

  function ensureMetaDescription() {
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "description";
      document.head.appendChild(meta);
    }
    return meta;
  }

  function ensureMetaKeywords() {
    let meta = document.querySelector('meta[name="keywords"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "keywords";
      document.head.appendChild(meta);
    }
    return meta;
  }

  function injectHeadTags() {
    const head = document.head;
    if (!head) return;

    RR_HEAD_TAGS.forEach(html => {
      const temp = document.createElement("div");
      temp.innerHTML = html.trim();
      const el = temp.firstElementChild;
      if (!el) return;

      const existing =
        el.id ? document.getElementById(el.id) :
        document.querySelector(`${el.tagName.toLowerCase()}[href="${el.getAttribute("href") || ""}"]`);

      if (!existing) {
        head.appendChild(el);
      }
    });
  }

  function injectScriptTagsSequentially() {
    const scripts = RR_SCRIPT_TAGS.slice();

    const loadNext = () => {
      if (scripts.length === 0) return;

      const html = scripts.shift();
      const temp = document.createElement("div");
      temp.innerHTML = html.trim();
      const original = temp.firstElementChild;
      if (!original) {
        loadNext();
        return;
      }

      const src = original.getAttribute("src");
      if (!src) {
        document.body.appendChild(original);
        loadNext();
        return;
      }

      const exists = Array.from(document.scripts).some(s => s.src === new URL(src, document.baseURI).href);
      if (exists) {
        loadNext();
        return;
      }

      const script = document.createElement("script");
      for (const attr of original.attributes) {
        script.setAttribute(attr.name, attr.value);
      }

      script.async = false;

      if (script.src) {
        script.addEventListener("load", loadNext);
        script.addEventListener("error", () => {
          console.warn("[games.js] failed to load script:", script.src);
          loadNext();
        });
      } else {
        loadNext();
      }

      document.body.appendChild(script);

      if (!script.src) {
        loadNext();
      }
    };

    loadNext();
  }

  function updateHeadForGame(game) {
    if (!game) return;

    document.title = game.name;

    const descriptionMeta = ensureMetaDescription();
    descriptionMeta.content = game.description;

    const keywordsMeta = ensureMetaKeywords();
    const gameKeywords = [
      ...SITE_KEYWORDS,
      game.name,
      ...(Array.isArray(game.tags) ? game.tags : [])
    ];
    keywordsMeta.content = [...new Set(gameKeywords)].join(", ");
  }

  function init() {
    const game = getGameDataForCurrentPage();
    if (!game) return;

    injectHeadTags();
    updateHeadForGame(game);
    injectScriptTagsSequentially();

    console.log("[games.js] injected shared head tags");
    console.log("[games.js] injected shared script tags");
    console.log("[games.js] updated page:", game.name);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
