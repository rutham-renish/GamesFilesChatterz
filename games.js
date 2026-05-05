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

  // Your reusable RR head tags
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

  // Your reusable RR script tags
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

    updateHeadForGame(game);

    console.log("[games.js] Game:", game.name);
    console.log("[games.js] RR_HEAD_TAGS ready:", RR_HEAD_TAGS.length);
    console.log("[games.js] RR_SCRIPT_TAGS ready:", RR_SCRIPT_TAGS.length);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
