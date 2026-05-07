// script.js
document.addEventListener("DOMContentLoaded", () => {
  if (localStorage.getItem("r-touch") === null) localStorage.setItem("r-touch", "on");

  if (window.__rrAccountProfilesLoaded) {
    console.warn("[RR Profiles] script already loaded");
    return;
  }
  window.__rrAccountProfilesLoaded = true;

  const firebaseConfig = {
    apiKey: "AIzaSyB1OXqvU6bi9cp-aPs6AGNnCaTGwHtkuUs",
    authDomain: "therrweb.firebaseapp.com",
    projectId: "therrweb",
    storageBucket: "therrweb",
    messagingSenderId: "77162554401",
    appId: "1:77162554401:web:4462bfcbbee40167b9af60",
    measurementId: "G-WC9WXR0CY5"
  };

  const BOOT_LOG = "[RR Profiles]";

  function rrDbg(...args) {
    console.log(BOOT_LOG, ...args);
  }

  function rrWarn(...args) {
    console.warn(BOOT_LOG, ...args);
  }

  function rrErr(...args) {
    console.error(BOOT_LOG, ...args);
  }

  function isFirebaseReady() {
    return !!(
      window.firebase &&
      typeof window.firebase.initializeApp === "function" &&
      typeof window.firebase.auth === "function" &&
      typeof window.firebase.firestore === "function"
    );
  }

  function waitForFirebaseReady(timeoutMs = 12000) {
    return new Promise((resolve, reject) => {
      const start = Date.now();

      const tick = () => {
        if (isFirebaseReady()) {
          resolve();
          return;
        }

        if (Date.now() - start >= timeoutMs) {
          reject(new Error("Firebase did not become ready in time."));
          return;
        }

        setTimeout(tick, 50);
      };

      tick();
    });
  }

  async function startRRProfiles() {
    rrDbg("boot start", {
      path: window.location.pathname,
      readyState: document.readyState
    });

    try {
      rrDbg("waiting for Firebase...");
      await waitForFirebaseReady();
      rrDbg("Firebase is ready");
    } catch (e) {
      rrErr("Firebase wait failed:", e);
      return;
    }

    if (!(window.firebase && firebase.apps && firebase.apps.length)) {
      firebase.initializeApp(firebaseConfig);
      rrDbg("Firebase app initialized");
    } else {
      rrDbg("Firebase app already initialized");
    }

    firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch((e) => {
      rrWarn("setPersistence failed:", e);
    });

    const db = firebase.firestore();
    const publicPages = ["/", "/index.html", "/settings/login.html"];
    const currentPath = window.location.pathname;

    const userFullNameSpan = document.getElementById("user-fullname");
    const emailSigninInput = document.querySelector(".email-signin");
    const passwordSigninInput = document.querySelector(".password-signin");
    const emailSignupInput = document.querySelector(".email-signup");
    const passwordSignupInput = document.querySelector(".password-signup");
    const nameSignupInput = document.querySelector(".name-signup");
    const termsCheckbox = document.getElementById("terms-checkbox");

    const signInBtn = document.querySelector(".sign-in-btn");
    const signUpBtn = document.querySelector(".sign-up-btn");
    const forgotPasswordBtn = document.querySelector(".forgot-password-btn");

    const errorLoginMsg = document.querySelector(".flip-card__front .error-message");
    const errorSignupMsg = document.querySelector(".flip-card__back .error-message");

    const changePasswordBtn = document.getElementById("change-password");
    const deleteAccountBtn = document.getElementById("delete-account");
    const saveBtn = document.getElementById("save-game-data");
    const loadBtn = document.getElementById("load-game-data");
    const signOutBtn = document.getElementById("sign-out");
    const clearLocalBtn = document.getElementById("clear-local-btn");
    const clearFirestoreBtn = document.getElementById("clear-firestore-btn");

    const prefGenderSelect = document.getElementById("pref-gender");
    const prefTagsHost = document.getElementById("pref-tags");
    const prefSaveBtn = document.getElementById("save-preferences-btn");
    const prefStatus = document.getElementById("pref-status");

    let rrLastAuthEmail = "";
    let verifyPoll = null;
    let resendTimer = null;
    let rrVerificationPending = false;

    function rrCleanEmail(v) {
      return String(v || "").trim().toLowerCase();
    }

    function rrCleanGender(v) {
      const s = String(v || "").trim().toLowerCase();
      if (s === "male" || s === "female" || s === "unspecified") return s;
      return "unspecified";
    }

    function rrGenderText(v) {
      const g = rrCleanGender(v);
      if (g === "male") return "Male";
      if (g === "female") return "Female";
      return "Unspecified";
    }

    function rrSetGenderGlobals(gender) {
      const raw = rrCleanGender(gender);
      window.RRGenderRaw = raw;
      window.RRGenderText = rrGenderText(raw);
    }

    function rrNormalizeTags(value) {
      if (!Array.isArray(value)) return [];
      const out = [];
      const seen = new Set();

      for (const raw of value) {
        const tag = String(raw || "").trim();
        if (!tag) continue;
        if (seen.has(tag)) continue;
        seen.add(tag);
        out.push(tag);
      }

      return out;
    }

    function profileDocIdForEmail(email, verified = false) {
      const e = rrCleanEmail(email);
      if (!e) return null;
      return verified ? e : `UNVERIFIED ${e}`;
    }

    async function waitForAuthReady(user, timeoutMs = 6000) {
      const start = Date.now();
      while (Date.now() - start < timeoutMs) {
        try {
          await user.getIdToken(true);
        } catch (e) {
          rrWarn("getIdToken(true) retry:", e);
        }
        try {
          await user.reload();
        } catch (e) {
          rrWarn("user.reload() retry:", e);
        }

        const current = firebase.auth().currentUser;
        if (current && current.uid === user.uid) return true;

        await new Promise(r => setTimeout(r, 200));
      }
      return false;
    }

    function getEmailForProfile(user, fallbackEmail = "") {
      const fromUser =
        rrCleanEmail(user && user.email) ||
        rrCleanEmail(
          user &&
          user.providerData &&
          user.providerData.find(p => p && p.email && rrCleanEmail(p.email)) &&
          user.providerData.find(p => p && p.email && rrCleanEmail(p.email)).email
        ) ||
        "";

      const fromInput =
        rrCleanEmail(emailSigninInput && emailSigninInput.value) ||
        rrCleanEmail(emailSignupInput && emailSignupInput.value) ||
        rrCleanEmail(fallbackEmail) ||
        rrCleanEmail(rrLastAuthEmail);

      const email = fromUser || fromInput;
      rrDbg("getEmailForProfile", { fromUser, fromInput, result: email });
      return email;
    }

    function rrNormalizeFavoriteTags(value) {
      return rrNormalizeTags(value);
    }

    function rrParsePrefsFromLocalStorage() {
      try {
        const raw = localStorage.getItem("rr_preferences");
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        return rrNormalizeFavoriteTags(parsed && parsed.favoriteTags);
      } catch {
        return [];
      }
    }

    function rrGetLocalProfileState() {
      const state = {
        uid: localStorage.getItem("rr_profile_uid") || "",
        email: localStorage.getItem("rr_profile_email") || "",
        name: localStorage.getItem("rr_profile_name") || "",
        verified: localStorage.getItem("rr_profile_verified") === "true",
        gender: rrCleanGender(localStorage.getItem("rr_profile_gender")),
        favoriteTags: rrParsePrefsFromLocalStorage()
      };

      rrSetGenderGlobals(state.gender);
      return state;
    }

    function rrComputeProfileSignature(state) {
      const clean = {
        uid: String(state.uid || ""),
        email: rrCleanEmail(state.email),
        name: String(state.name || ""),
        verified: !!state.verified,
        gender: rrCleanGender(state.gender),
        favoriteTags: rrNormalizeFavoriteTags(state.favoriteTags)
      };
      return JSON.stringify(clean);
    }

    function rrWriteLocalProfileState(state) {
      const clean = {
        uid: String(state.uid || ""),
        email: rrCleanEmail(state.email),
        name: String(state.name || ""),
        verified: !!state.verified,
        gender: rrCleanGender(state.gender),
        favoriteTags: rrNormalizeFavoriteTags(state.favoriteTags)
      };

      localStorage.setItem("rr_profile_uid", clean.uid);
      localStorage.setItem("rr_profile_email", clean.email);
      localStorage.setItem("rr_profile_name", clean.name);
      localStorage.setItem("rr_profile_verified", String(clean.verified));
      localStorage.setItem("rr_profile_gender", clean.gender);
      localStorage.setItem("rr_preferences", JSON.stringify({ favoriteTags: clean.favoriteTags }));
      localStorage.setItem("rr_profile_signature", rrComputeProfileSignature(clean));

      rrSetGenderGlobals(clean.gender);
      rrDbg("local profile state written", clean);
      return clean;
    }

    function rrGetProfileStateFromCloudData(data, fallbackUser) {
      const favoriteTags = rrNormalizeFavoriteTags(
        (data && data.preferences && data.preferences.favoriteTags) ||
        []
      );

      return {
        uid: String((data && data.uid) || (fallbackUser && fallbackUser.uid) || ""),
        email: rrCleanEmail((data && data.email) || (fallbackUser && fallbackUser.email) || ""),
        name: String((data && data.name) || (fallbackUser && fallbackUser.displayName) || ""),
        verified: typeof (data && data.verified) === "boolean"
          ? !!data.verified
          : !!(fallbackUser && fallbackUser.emailVerified),
        gender: rrCleanGender((data && data.gender) || "unspecified"),
        favoriteTags
      };
    }

    function rrApplyProfileStateToUI(state) {
      const clean = {
        uid: String(state.uid || ""),
        email: rrCleanEmail(state.email),
        name: String(state.name || ""),
        verified: !!state.verified,
        gender: rrCleanGender(state.gender),
        favoriteTags: rrNormalizeFavoriteTags(state.favoriteTags)
      };

      if (userFullNameSpan) userFullNameSpan.textContent = clean.name;

      const userEmailSpan = document.getElementById("user-email");
      const userUidSpan = document.getElementById("user-uid");
      if (userEmailSpan) userEmailSpan.textContent = clean.email;
      if (userUidSpan) userUidSpan.textContent = clean.uid;

      if (prefGenderSelect) prefGenderSelect.value = clean.gender;

      const tagPicker = document.getElementById("rr-tag-picker");
      if (tagPicker) {
        tagPicker.querySelectorAll('input[type="checkbox"][data-rr-tag-value]').forEach(cb => {
          cb.checked = clean.favoriteTags.includes(cb.dataset.rrTagValue);
        });
      } else if (prefTagsHost) {
        prefTagsHost.value = clean.favoriteTags.join(", ");
      }

      rrSetGenderGlobals(clean.gender);
      rrDbg("applied profile state to UI", clean);
    }

    function rrRenderTagPicker() {
      if (!prefTagsHost) return null;

      let host = document.getElementById("rr-tag-picker");
      if (host) return host;

      const allTags = Array.isArray(window.RRAllTags) ? window.RRAllTags : [];
      if (!allTags.length) {
        rrWarn("No tags found. Keeping textarea fallback.");
        prefTagsHost.style.display = "block";
        return null;
      }

      prefTagsHost.style.display = "none";

      host = document.createElement("div");
      host.id = "rr-tag-picker";
      host.style.display = "grid";
      host.style.gridTemplateColumns = "repeat(auto-fit, minmax(140px, 1fr))";
      host.style.gap = "8px";
      host.style.marginTop = "10px";
      host.style.maxHeight = "260px";
      host.style.overflow = "auto";
      host.style.padding = "8px";
      host.style.border = "1px solid #333";
      host.style.borderRadius = "8px";
      host.style.background = "#1f1f1f";
      host.style.color = "#dedede";

      const title = document.createElement("div");
      title.style.gridColumn = "1 / -1";
      title.style.fontWeight = "bold";
      title.textContent = "Choose your favourite tags";
      host.appendChild(title);

      for (const tag of allTags) {
        const label = document.createElement("label");
        label.style.display = "flex";
        label.style.alignItems = "center";
        label.style.gap = "8px";
        label.style.cursor = "pointer";
        label.style.userSelect = "none";

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.value = tag;
        cb.dataset.rrTagValue = tag;

        const span = document.createElement("span");
        span.textContent = tag;

        label.appendChild(cb);
        label.appendChild(span);
        host.appendChild(label);
      }

      prefTagsHost.parentNode.insertBefore(host, prefTagsHost);
      return host;
    }

    function rrGetPrefsFromUI() {
      const gender = rrCleanGender(prefGenderSelect ? prefGenderSelect.value : "unspecified");
      const tagPicker = document.getElementById("rr-tag-picker");

      let favoriteTags = [];
      if (tagPicker) {
        favoriteTags = Array.from(
          tagPicker.querySelectorAll('input[type="checkbox"][data-rr-tag-value]:checked')
        ).map(cb => cb.dataset.rrTagValue);
      } else if (prefTagsHost) {
        favoriteTags = String(prefTagsHost.value || "")
          .split(/[\n,]/g)
          .map(s => s.trim())
          .filter(Boolean);
      }

      const clean = {
        gender,
        favoriteTags: rrNormalizeFavoriteTags(favoriteTags)
      };

      rrDbg("prefs from UI", clean);
      return clean;
    }

    function rrSetPrefsStatus(message, isError = false) {
      if (!prefStatus) return;
      prefStatus.textContent = message || "";
      prefStatus.style.color = isError ? "crimson" : "inherit";
    }

    function rrPrefsEqual(a, b) {
      const x = {
        gender: rrCleanGender(a && a.gender),
        favoriteTags: rrNormalizeFavoriteTags(a && a.favoriteTags)
      };
      const y = {
        gender: rrCleanGender(b && b.gender),
        favoriteTags: rrNormalizeFavoriteTags(b && b.favoriteTags)
      };
      return x.gender === y.gender && JSON.stringify(x.favoriteTags) === JSON.stringify(y.favoriteTags);
    }

    async function rrReadCloudProfileState(user) {
      if (!user) return null;

      const email = getEmailForProfile(user);
      if (!email) return null;

      const verifiedId = profileDocIdForEmail(email, true);
      const unverifiedId = profileDocIdForEmail(email, false);

      async function readDoc(docId) {
        try {
          const snap = await db.collection("Profiles").doc(docId).get({ source: "server" });
          if (snap && snap.exists) return snap.data() || null;
        } catch (e) {
          rrWarn("server read failed:", docId, e);
        }

        try {
          const snap = await db.collection("Profiles").doc(docId).get();
          if (snap && snap.exists) return snap.data() || null;
        } catch (e) {
          rrWarn("fallback read failed:", docId, e);
        }

        return null;
      }

      const verifiedData = await readDoc(verifiedId);
      if (verifiedData) return rrGetProfileStateFromCloudData(verifiedData, user);

      const unverifiedData = await readDoc(unverifiedId);
      if (unverifiedData) return rrGetProfileStateFromCloudData(unverifiedData, user);

      return null;
    }

    async function rrRefreshProfileFromCloudIfChanged(user) {
      const cloudState = await rrReadCloudProfileState(user);
      const localState = rrGetLocalProfileState();

      const nextState = cloudState || {
        uid: user && user.uid || localState.uid || "",
        email: user && user.email || localState.email || "",
        name: user && user.displayName || localState.name || "",
        verified: !!(user && user.emailVerified),
        gender: localState.gender || "unspecified",
        favoriteTags: localState.favoriteTags || []
      };

      const nextSig = rrComputeProfileSignature(nextState);
      const prevSig = localStorage.getItem("rr_profile_signature") || "";

      if (nextSig === prevSig) {
        rrDbg("profile unchanged, local sync skipped");
        rrSetGenderGlobals(nextState.gender);
        rrApplyProfileStateToUI(nextState);
        return nextState;
      }

      rrDbg("profile changed, updating localStorage", { prevSig, nextSig, nextState });
      rrWriteLocalProfileState(nextState);
      rrApplyProfileStateToUI(nextState);
      return nextState;
    }

    function rrCleanTimestampString(date = new Date()) {
      const pad = (n) => String(n).padStart(2, "0");
      return `[${pad(date.getHours())}.${pad(date.getMinutes())}.${pad(date.getSeconds())} ${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()}]`;
    }

    const RR_PLAY_STORAGE_KEY = "rr_play_state_v3";
    const RR_PLAY_SIGNATURE_KEY = "rr_play_signature_v3";
    let rrPlayFlushTimer = null;
    let rrPlayFlushBusy = false;

    function rrPlayDbg(...args) {
      console.log("[PLAY]", ...args);
    }

    function rrPlayWarn(...args) {
      console.warn("[PLAY]", ...args);
    }

    function rrSafeJsonParse(raw, fallback) {
      try {
        return raw ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    }

    function rrCreateEmptyPlayState() {
      return {
        activeSession: null,
        logs: [],
        totalPlays: 0,
        totalPlayMs: 0,
        gameStats: {},
        tagStats: {},
        mostPlayedGame: null,
        mostPlayedTag: null,
        pendingEvents: []
      };
    }

    function rrNormalizePlayState(raw) {
      const src = raw && typeof raw === "object" ? raw : {};
      return {
        activeSession: src.activeSession && typeof src.activeSession === "object" ? src.activeSession : null,
        logs: Array.isArray(src.logs) ? src.logs : [],
        totalPlays: Number(src.totalPlays || 0),
        totalPlayMs: Number(src.totalPlayMs || 0),
        gameStats: src.gameStats && typeof src.gameStats === "object" ? src.gameStats : {},
        tagStats: src.tagStats && typeof src.tagStats === "object" ? src.tagStats : {},
        mostPlayedGame: src.mostPlayedGame || null,
        mostPlayedTag: src.mostPlayedTag || null,
        pendingEvents: Array.isArray(src.pendingEvents) ? src.pendingEvents : []
      };
    }

    function rrLoadPlayState() {
      return rrNormalizePlayState(rrSafeJsonParse(localStorage.getItem(RR_PLAY_STORAGE_KEY), null));
    }

    function rrSavePlayState(state) {
      const clean = rrNormalizePlayState(state);
      localStorage.setItem(RR_PLAY_STORAGE_KEY, JSON.stringify(clean));
      rrPlayDbg("saved local play state", {
        totalPlays: clean.totalPlays,
        totalPlayMs: clean.totalPlayMs,
        logs: clean.logs.length,
        pendingEvents: clean.pendingEvents.length
      });
      return clean;
    }

    function rrPlayComputeTopEntry(map) {
      let best = null;
      for (const value of Object.values(map || {})) {
        if (!value) continue;
        if (!best || Number(value.totalPlayMs || 0) > Number(best.totalPlayMs || 0)) {
          best = value;
        }
      }
      return best;
    }

    function rrPlayUpdateTopStats(state) {
      state.mostPlayedGame = rrPlayComputeTopEntry(state.gameStats);
      state.mostPlayedTag = rrPlayComputeTopEntry(state.tagStats);
    }

    function rrPlayCreateSessionId() {
      if (window.crypto && typeof window.crypto.randomUUID === "function") {
        return window.crypto.randomUUID();
      }
      return `rr_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    }

    function rrPlayScheduleFlush() {
      if (rrPlayFlushTimer) clearTimeout(rrPlayFlushTimer);
      rrPlayFlushTimer = setTimeout(() => {
        rrPlayFlushTimer = null;
        rrPlayFlushToCloud(false).catch(e => rrPlayWarn("flush failed:", e));
      }, 7000);
    }

    function rrPlayQueueEvent(evt) {
      const state = rrLoadPlayState();
      state.pendingEvents.push({
        ...evt,
        queuedAt: Date.now()
      });
      rrSavePlayState(state);
      rrPlayScheduleFlush();
    }

    function rrPlayFinalizeActiveSession(reason = "switch") {
      const state = rrLoadPlayState();
      const active = state.activeSession;

      if (!active) return null;

      const endedAt = Date.now();
      const durationMs = Math.max(0, endedAt - Number(active.startedAt || endedAt));
      const stamp = rrCleanTimestampString(new Date(endedAt));

      state.activeSession = null;
      state.totalPlayMs += durationMs;

      const gameKey = String(active.path || "");
      if (gameKey) {
        if (!state.gameStats[gameKey]) {
          state.gameStats[gameKey] = {
            path: gameKey,
            name: active.name || gameKey,
            plays: 0,
            totalPlayMs: 0,
            lastPlayedAt: 0
          };
        }
        state.gameStats[gameKey].totalPlayMs = Number(state.gameStats[gameKey].totalPlayMs || 0) + durationMs;
        state.gameStats[gameKey].lastPlayedAt = endedAt;
      }

      for (const tag of Array.isArray(active.tags) ? active.tags : []) {
        const cleanTag = String(tag || "").trim();
        if (!cleanTag) continue;
        if (!state.tagStats[cleanTag]) {
          state.tagStats[cleanTag] = {
            tag: cleanTag,
            plays: 0,
            totalPlayMs: 0,
            lastPlayedAt: 0
          };
        }
        state.tagStats[cleanTag].totalPlayMs = Number(state.tagStats[cleanTag].totalPlayMs || 0) + durationMs;
        state.tagStats[cleanTag].lastPlayedAt = endedAt;
      }

      state.logs.unshift(`${stamp} ${active.name}`);
      for (const tag of Array.isArray(active.tags) ? active.tags : []) {
        state.logs.unshift(`${stamp} ${tag}`);
      }

      state.logs = state.logs.slice(0, 1000);

      state.pendingEvents.push({
        type: "close",
        sessionId: active.sessionId,
        path: active.path,
        name: active.name,
        tags: active.tags,
        openedAt: active.startedAt,
        closedAt: endedAt,
        durationMs,
        reason,
        stamp
      });

      rrPlayUpdateTopStats(state);
      rrSavePlayState(state);
      rrPlayScheduleFlush();

      rrPlayDbg("finalized session", {
        path: active.path,
        durationMs,
        reason
      });

      return durationMs;
    }

    function rrPlayStartGameSession(gameMeta) {
      const meta = gameMeta && typeof gameMeta === "object" ? gameMeta : {};
      const path = String(meta.path || "").trim();
      const name = String(meta.name || path || "Unknown").trim();
      const tags = Array.isArray(meta.tags) ? meta.tags.map(t => String(t || "").trim()).filter(Boolean) : [];
      const startedAt = Date.now();
      const sessionId = rrPlayCreateSessionId();
      const stamp = rrCleanTimestampString(new Date(startedAt));

      if (!path) {
        rrPlayWarn("startGameSession called without path");
        return null;
      }

      rrPlayFinalizeActiveSession("new-game");

      const state = rrLoadPlayState();
      state.totalPlays += 1;
      state.activeSession = {
        sessionId,
        path,
        name,
        tags,
        startedAt,
        interface: String(meta.interface || ""),
        rTouchMode: meta.rTouchMode || null
      };

      state.logs.unshift(`${stamp} ${name}`);
      for (const tag of tags) {
        state.logs.unshift(`${stamp} ${tag}`);
      }

      state.logs = state.logs.slice(0, 1000);

      if (!state.gameStats[path]) {
        state.gameStats[path] = {
          path,
          name,
          plays: 0,
          totalPlayMs: 0,
          lastPlayedAt: 0
        };
      }
      state.gameStats[path].plays = Number(state.gameStats[path].plays || 0) + 1;
      state.gameStats[path].lastPlayedAt = startedAt;
      state.gameStats[path].name = name;

      for (const tag of tags) {
        if (!state.tagStats[tag]) {
          state.tagStats[tag] = {
            tag,
            plays: 0,
            totalPlayMs: 0,
            lastPlayedAt: 0
          };
        }
        state.tagStats[tag].plays = Number(state.tagStats[tag].plays || 0) + 1;
        state.tagStats[tag].lastPlayedAt = startedAt;
      }

      rrPlayUpdateTopStats(state);
      rrSavePlayState(state);

      rrPlayQueueEvent({
        type: "open",
        sessionId,
        path,
        name,
        tags,
        openedAt: startedAt,
        stamp,
        interface: String(meta.interface || ""),
        rTouchMode: meta.rTouchMode || null
      });

      rrPlayDbg("started session", { path, name, tags, sessionId, stamp });
      return sessionId;
    }

    function rrPlayComputeCloudSignature(playData) {
      const p = rrNormalizePlayState(playData);
      const summary = {
        totalPlays: p.totalPlays,
        totalPlayMs: p.totalPlayMs,
        logs: p.logs,
        mostPlayedGame: p.mostPlayedGame ? {
          path: p.mostPlayedGame.path,
          plays: p.mostPlayedGame.plays,
          totalPlayMs: p.mostPlayedGame.totalPlayMs
        } : null,
        mostPlayedTag: p.mostPlayedTag ? {
          tag: p.mostPlayedTag.tag,
          plays: p.mostPlayedTag.plays,
          totalPlayMs: p.mostPlayedTag.totalPlayMs
        } : null
      };
      return JSON.stringify(summary);
    }

    async function rrPlayFlushToCloud(force = false) {
      if (rrPlayFlushBusy) return false;

      const user = firebase.auth().currentUser;
      if (!user) return false;

      const state = rrLoadPlayState();
      if (!force && (!state.pendingEvents || !state.pendingEvents.length)) return false;

      rrPlayFlushBusy = true;
      try {
        const email = getEmailForProfile(user);
        if (!email) return false;

        const docId = profileDocIdForEmail(email, !!user.emailVerified);
        const playPayload = {
          activeSession: null,
          logs: state.logs,
          totalPlays: state.totalPlays,
          totalPlayMs: state.totalPlayMs,
          gameStats: state.gameStats,
          tagStats: state.tagStats,
          mostPlayedGame: state.mostPlayedGame,
          mostPlayedTag: state.mostPlayedTag
        };

        await db.collection("Profiles").doc(docId).set({
          play: playPayload,
          playUpdatedAt: firebase.firestore.Timestamp.now()
        }, { merge: true });

        state.pendingEvents = [];
        rrSavePlayState(state);
        localStorage.setItem(RR_PLAY_SIGNATURE_KEY, rrPlayComputeCloudSignature(playPayload));

        rrPlayDbg("flushed play state to cloud", {
          docId,
          logs: state.logs.length
        });

        return true;
      } catch (e) {
        rrPlayWarn("cloud flush failed:", e);
        return false;
      } finally {
        rrPlayFlushBusy = false;
      }
    }

    async function rrPlaySyncFromCloudIfChanged(user) {
      if (!user) return null;

      const email = getEmailForProfile(user);
      if (!email) return null;

      const verifiedId = profileDocIdForEmail(email, true);
      const unverifiedId = profileDocIdForEmail(email, false);

      async function readDoc(docId) {
        try {
          const snap = await db.collection("Profiles").doc(docId).get({ source: "server" });
          if (snap && snap.exists) return snap.data() || null;
        } catch (e) {
          rrPlayWarn("server play read failed:", docId, e);
        }

        try {
          const snap = await db.collection("Profiles").doc(docId).get();
          if (snap && snap.exists) return snap.data() || null;
        } catch (e) {
          rrPlayWarn("fallback play read failed:", docId, e);
        }

        return null;
      }

      const cloud = (await readDoc(verifiedId)) || (await readDoc(unverifiedId));
      const cloudPlay = cloud && cloud.play ? cloud.play : null;

      const cloudSig = rrPlayComputeCloudSignature(cloudPlay);
      const localSig = localStorage.getItem(RR_PLAY_SIGNATURE_KEY) || "";

      if (!cloudPlay) {
        rrPlayDbg("no cloud play state found");
        return rrLoadPlayState();
      }

      if (cloudSig === localSig) {
        rrPlayDbg("play state unchanged, local sync skipped");
        return rrLoadPlayState();
      }

      const local = rrLoadPlayState();
      const merged = rrNormalizePlayState({
        ...cloudPlay,
        activeSession: local.activeSession,
        pendingEvents: local.pendingEvents
      });

      rrSavePlayState(merged);
      localStorage.setItem(RR_PLAY_SIGNATURE_KEY, cloudSig);

      rrPlayDbg("synced play state from cloud", {
        logs: merged.logs.length
      });

      return merged;
    }

    function rrBindPrefsUI() {
      rrSetGenderGlobals("unspecified");

      if (prefGenderSelect && !prefGenderSelect.dataset.rrBound) {
        prefGenderSelect.dataset.rrBound = "1";
        prefGenderSelect.value = prefGenderSelect.value || "unspecified";
        prefGenderSelect.addEventListener("change", () => {
          rrSetGenderGlobals(prefGenderSelect.value);
        });
      }

      rrRenderTagPicker();

      if (prefSaveBtn && !prefSaveBtn.dataset.rrBound) {
        prefSaveBtn.dataset.rrBound = "1";
        prefSaveBtn.addEventListener("click", async () => {
          const u = firebase.auth().currentUser;
          if (!u) {
            rrSetPrefsStatus("Sign in first.", true);
            return;
          }

          try {
            const before = rrGetLocalProfileState();
            const after = rrGetPrefsFromUI();
            if (rrPrefsEqual(before, after)) {
              rrSetPrefsStatus("No changes to save.");
              rrDbg("preferences save skipped, nothing changed");
              return;
            }

            const email = getEmailForProfile(u);
            const docId = profileDocIdForEmail(email, !!u.emailVerified);
            await db.collection("Profiles").doc(docId).set({
              gender: after.gender,
              preferences: {
                favoriteTags: after.favoriteTags
              },
              preferencesUpdatedAt: firebase.firestore.Timestamp.now()
            }, { merge: true });

            rrWriteLocalProfileState({
              uid: u.uid,
              email: u.email || email,
              name: u.displayName || "",
              verified: !!u.emailVerified,
              gender: after.gender,
              favoriteTags: after.favoriteTags
            });

            rrApplyProfileStateToUI(after);
            rrSetPrefsStatus("Preferences saved.");
          } catch (e) {
            rrErr("preferences save failed:", e);
            rrSetPrefsStatus("Save failed.", true);
          }
        });
      }
    }

    rrBindPrefsUI();

    async function handleSignedOut() {
      if (rrVerificationPending) return;
      if (userFullNameSpan) userFullNameSpan.textContent = "";
      const signedOutView = document.getElementById("auth-container");
      const signedInView = document.getElementById("user-controls");
      if (signedOutView && signedInView) {
        signedOutView.style.display = "block";
        signedInView.style.display = "none";
      }
    }

    async function handleSignedIn(user) {
      try {
        if (userFullNameSpan) userFullNameSpan.textContent = user.displayName || "";

        const signedOutView = document.getElementById("auth-container");
        const signedInView = document.getElementById("user-controls");
        const userEmailSpan = document.getElementById("user-email");
        const userUidSpan = document.getElementById("user-uid");

        if (signedOutView && signedInView) {
          signedOutView.style.display = "none";
          signedInView.style.display = "block";
        }
        if (userEmailSpan) userEmailSpan.textContent = user.email || "";
        if (userUidSpan) userUidSpan.textContent = user.uid || "";

        await syncProfileDocForUser(user, user.email);
        await rrRefreshProfileFromCloudIfChanged(user);

        if (window.RRPlay && typeof window.RRPlay.syncFromCloudIfChanged === "function") {
          await window.RRPlay.syncFromCloudIfChanged(user).catch(e => rrWarn("RRPlay sync failed:", e));
        }

        rrDbg("handleSignedIn complete", {
          uid: user.uid,
          email: user.email,
          verified: user.emailVerified
        });
      } catch (e) {
        rrErr("handleSignedIn error:", e);
        handleSignedOut();
      }
    }

    async function createSignupProfileDoc(user, fullName, emailHint = "") {
      if (!user) {
        rrWarn("createSignupProfileDoc: missing user");
        return false;
      }

      await waitForAuthReady(user, 6000);

      const email = getEmailForProfile(user, emailHint);
      if (!email) {
        rrErr("createSignupProfileDoc: no email found", { user });
        return false;
      }

      const docId = profileDocIdForEmail(email, false);
      const now = firebase.firestore.Timestamp.now();
      const local = rrGetLocalProfileState();

      return writeProfileDoc(docId, {
        uid: user.uid,
        name: fullName || user.displayName || "",
        email,
        accountCreated: now,
        lastSignedIn: now,
        verified: false,
        gender: rrCleanGender(local.gender),
        preferences: {
          favoriteTags: rrNormalizeTags(local.favoriteTags)
        }
      }, "signup");
    }

    async function syncProfileDocForUser(user, emailHint = "") {
      if (!user) {
        rrWarn("syncProfileDocForUser: missing user");
        return false;
      }

      await waitForAuthReady(user, 6000);

      const email = getEmailForProfile(user, emailHint);
      if (!email) {
        rrErr("syncProfileDocForUser: no email found", { user });
        return false;
      }

      const verified = !!user.emailVerified;
      const docId = profileDocIdForEmail(email, verified);
      const now = firebase.firestore.Timestamp.now();

      const existing = await getExistingProfileDataForEmail(email).catch(err => {
        rrWarn("existing profile lookup failed", {
          email,
          code: err && err.code,
          message: err && err.message
        });
        return null;
      });

      if (!existing) {
        const local = rrGetLocalProfileState();
        return writeProfileDoc(docId, {
          uid: user.uid,
          name: user.displayName || "",
          email,
          verified,
          gender: rrCleanGender(local.gender),
          preferences: {
            favoriteTags: rrNormalizeTags(local.favoriteTags)
          },
          accountCreated: now,
          lastSignedIn: now
        }, "sync-create");
      }

      return writeProfileDoc(docId, {
        uid: user.uid,
        lastSignedIn: now
      }, "sync-touch");
    }

    async function migrateProfileDocToVerifiedIfNeeded(user) {
      if (!user || !user.email || !user.emailVerified) return false;

      const email = rrCleanEmail(user.email);
      const unverifiedId = profileDocIdForEmail(email, false);
      const verifiedId = profileDocIdForEmail(email, true);

      rrDbg("migrateProfileDocToVerifiedIfNeeded", { email, unverifiedId, verifiedId });

      try {
        const unSnap = await db.collection("Profiles").doc(unverifiedId).get();
        if (!unSnap.exists) {
          rrDbg("no unverified doc found, syncing verified doc instead");
          await syncProfileDocForUser(user, email);
          return true;
        }

        const data = unSnap.data() || {};
        const now = firebase.firestore.Timestamp.now();

        const ok = await writeProfileDoc(verifiedId, {
          ...data,
          uid: user.uid,
          email,
          verified: true,
          migratedAt: now,
          lastSignedIn: now
        }, "migrate-to-verified");

        if (ok) {
          await db.collection("Profiles").doc(unverifiedId).delete().catch(err => {
            rrWarn("delete unverified doc failed", {
              email,
              code: err && err.code,
              message: err && err.message
            });
          });
        }

        return ok;
      } catch (e) {
        rrErr("migrateProfileDocToVerifiedIfNeeded failed", {
          email,
          code: e && e.code,
          message: e && e.message,
          err: e
        });
        return false;
      }
    }

    async function updateProfileLastSaved(user) {
      if (!user) return false;
      const email = getEmailForProfile(user);
      if (!email) {
        rrErr("updateProfileLastSaved: no email");
        return false;
      }

      const docId = profileDocIdForEmail(email, !!user.emailVerified);
      return writeProfileDoc(docId, {
        lastSaved: firebase.firestore.Timestamp.now()
      }, "lastSaved");
    }

    async function updateProfileLastLoaded(user) {
      if (!user) return false;
      const email = getEmailForProfile(user);
      if (!email) {
        rrErr("updateProfileLastLoaded: no email");
        return false;
      }

      const docId = profileDocIdForEmail(email, !!user.emailVerified);
      return writeProfileDoc(docId, {
        lastLoaded: firebase.firestore.Timestamp.now()
      }, "lastLoaded");
    }

    window.RRProfilesDebug = {
      logCurrentUser() {
        const u = firebase.auth().currentUser;
        rrDbg("currentUser", {
          uid: u && u.uid,
          email: u && u.email,
          verified: u && u.emailVerified,
          providerData: u && u.providerData
        });
      },
      logInputs() {
        rrDbg("inputs", {
          signinEmail: emailSigninInput && emailSigninInput.value,
          signupEmail: emailSignupInput && emailSignupInput.value,
          rrLastAuthEmail
        });
      },
      async testSync() {
        const u = firebase.auth().currentUser;
        rrDbg("testSync start");
        if (!u) return rrWarn("testSync: no current user");
        const email = getEmailForProfile(u);
        rrDbg("testSync using email", email);
        await syncProfileDocForUser(u, email);
        rrDbg("testSync done");
      },
      async testCreateSignupDoc() {
        const u = firebase.auth().currentUser;
        rrDbg("testCreateSignupDoc start");
        if (!u) return rrWarn("testCreateSignupDoc: no current user");
        const email = getEmailForProfile(u);
        await createSignupProfileDoc(u, u.displayName || "", email);
        rrDbg("testCreateSignupDoc done");
      },
      async testSaveStamp() {
        const u = firebase.auth().currentUser;
        rrDbg("testSaveStamp start");
        if (!u) return rrWarn("testSaveStamp: no current user");
        await updateProfileLastSaved(u);
        rrDbg("testSaveStamp done");
      },
      async testLoadStamp() {
        const u = firebase.auth().currentUser;
        rrDbg("testLoadStamp start");
        if (!u) return rrWarn("testLoadStamp: no current user");
        await updateProfileLastLoaded(u);
        rrDbg("testLoadStamp done");
      },
      async readDocs() {
        const u = firebase.auth().currentUser;
        if (!u) return rrWarn("readDocs: no current user");
        const email = getEmailForProfile(u);
        rrDbg("readDocs email", email);
        const a = await db.collection("Profiles").doc(profileDocIdForEmail(email, true)).get().catch(e => ({ exists: false, error: e }));
        const b = await db.collection("Profiles").doc(profileDocIdForEmail(email, false)).get().catch(e => ({ exists: false, error: e }));
        rrDbg("verified doc", a && a.exists ? a.data() : null);
        rrDbg("unverified doc", b && b.exists ? b.data() : null);
      },
      get genderText() {
        return window.RRGenderText;
      }
    };
    window.RRProfiles = window.RRProfilesDebug;

    function clearVerifyTimers() {
      if (verifyPoll) { clearInterval(verifyPoll); verifyPoll = null; }
      if (resendTimer) { clearInterval(resendTimer); resendTimer = null; }
    }

    function forceDisplay(el, value) {
      if (el) el.style.setProperty("display", value, "important");
    }

    function showVerifyWindow(userObj, statusText) {
      rrVerificationPending = true;
      clearVerifyTimers();

      const wrapper = document.querySelector(".wrapper");
      const ev = document.getElementById("email-verify");
      const evEmail = document.getElementById("ev-email");
      const evStatus = document.getElementById("ev-status");
      const resendBtn = document.getElementById("ev-resend");
      const cancelBtn = document.getElementById("ev-cancel");

      forceDisplay(wrapper, "none");
      forceDisplay(ev, "block");

      if (evEmail) evEmail.textContent = (userObj && userObj.email) || "";
      if (evStatus) evStatus.textContent = statusText || "Verification email sent. Check your inbox.";

      let secs = 60;
      if (resendBtn) {
        resendBtn.disabled = true;
        resendBtn.textContent = `Resend (${secs})`;
        resendTimer = setInterval(() => {
          secs--;
          if (secs <= 0) {
            clearInterval(resendTimer);
            resendTimer = null;
            resendBtn.disabled = false;
            resendBtn.textContent = "Resend";
          } else {
            resendBtn.textContent = `Resend (${secs})`;
          }
        }, 1000);

        resendBtn.onclick = async () => {
          try {
            const cur = firebase.auth().currentUser || userObj;
            if (cur) await cur.sendEmailVerification();
            if (evStatus) evStatus.textContent = "Verification email resent.";
            rrDbg("verification email resent");
          } catch (e) {
            rrErr("Resend failed:", e);
            if (evStatus) evStatus.textContent = "Resend failed — try again later.";
          }

          secs = 60;
          resendBtn.disabled = true;
          resendBtn.textContent = `Resend (${secs})`;
          if (resendTimer) clearInterval(resendTimer);
          resendTimer = setInterval(() => {
            secs--;
            if (secs <= 0) {
              clearInterval(resendTimer);
              resendTimer = null;
              resendBtn.disabled = false;
              resendBtn.textContent = "Resend";
            } else {
              resendBtn.textContent = `Resend (${secs})`;
            }
          }, 1000);
        };
      }

      if (cancelBtn) {
        cancelBtn.onclick = async () => {
          try {
            const cur = firebase.auth().currentUser || userObj;
            if (!cur) {
              rrVerificationPending = false;
              forceDisplay(ev, "none");
              forceDisplay(wrapper, "block");
              clearVerifyTimers();
              return;
            }

            const uid = cur.uid;
            const email = cur.email || "";

            try { await db.collection("userdata").doc(uid).delete().catch(() => {}); } catch (e) { rrWarn("delete userdata failed", e); }
            await deleteProfileDocsForEmail(email).catch(e => rrWarn("delete profiles failed", e));

            try { await cur.delete(); }
            catch (e) {
              rrWarn("cur.delete() failed (may require reauth):", e);
              try { await firebase.auth().signOut(); } catch (_) {}
            }
          } catch (e) {
            rrErr("Cancel-delete flow error:", e);
            try { await firebase.auth().signOut(); } catch (_) {}
          } finally {
            rrVerificationPending = false;
            forceDisplay(ev, "none");
            forceDisplay(wrapper, "block");
            clearVerifyTimers();
            sessionStorage.removeItem("rr_just_signed_up");
          }
        };
      }

      verifyPoll = setInterval(async () => {
        try {
          const cur = firebase.auth().currentUser || userObj;
          if (!cur) return;
          await cur.reload();

          if (cur.emailVerified) {
            clearVerifyTimers();
            rrVerificationPending = false;

            try { await migrateProfileDocToVerifiedIfNeeded(cur); } catch (e) { rrWarn("migrate after verify failed", e); }
            try { await syncProfileDocForUser(cur); } catch (e) { rrWarn("sync after verify failed", e); }
            try { await rrRefreshProfileFromCloudIfChanged(cur); } catch (e) { rrWarn("profile refresh after verify failed", e); }
            if (window.RRPlay && typeof window.RRPlay.syncFromCloudIfChanged === "function") {
              try { await window.RRPlay.syncFromCloudIfChanged(cur); } catch (e) { rrWarn("play sync after verify failed", e); }
            }

            if (evStatus) evStatus.textContent = "Verified — redirecting...";
            sessionStorage.removeItem("rr_just_signed_up");

            setTimeout(() => {
              const params = new URLSearchParams(window.location.search);
              const redirect = params.get("redirect");
              if (redirect) {
                try { window.location.replace(decodeURIComponent(redirect)); } catch (e) { window.location.href = "/"; }
              } else {
                window.location.href = "/";
              }
            }, 900);
          }
        } catch (e) {
          rrErr("Verification poll error:", e);
        }
      }, 3000);
    }

    async function handleSignedOut() {
      if (rrVerificationPending) return;
      if (userFullNameSpan) userFullNameSpan.textContent = "";
      const signedOutView = document.getElementById("auth-container");
      const signedInView = document.getElementById("user-controls");
      if (signedOutView && signedInView) {
        signedOutView.style.display = "block";
        signedInView.style.display = "none";
      }
    }

    async function handleSignedIn(user) {
      try {
        if (userFullNameSpan) userFullNameSpan.textContent = user.displayName || "";

        const signedOutView = document.getElementById("auth-container");
        const signedInView = document.getElementById("user-controls");
        const userEmailSpan = document.getElementById("user-email");
        const userUidSpan = document.getElementById("user-uid");

        if (signedOutView && signedInView) {
          signedOutView.style.display = "none";
          signedInView.style.display = "block";
        }
        if (userEmailSpan) userEmailSpan.textContent = user.email || "";
        if (userUidSpan) userUidSpan.textContent = user.uid || "";

        await syncProfileDocForUser(user, user.email);
        await rrRefreshProfileFromCloudIfChanged(user);

        if (window.RRPlay && typeof window.RRPlay.syncFromCloudIfChanged === "function") {
          await window.RRPlay.syncFromCloudIfChanged(user).catch(e => rrWarn("RRPlay sync failed:", e));
        }

        rrDbg("handleSignedIn complete", {
          uid: user.uid,
          email: user.email,
          verified: user.emailVerified
        });
      } catch (e) {
        rrErr("handleSignedIn error:", e);
        handleSignedOut();
      }
    }

    async function createSignupProfileDoc(user, fullName, emailHint = "") {
      if (!user) {
        rrWarn("createSignupProfileDoc: missing user");
        return false;
      }

      await waitForAuthReady(user, 6000);

      const email = getEmailForProfile(user, emailHint);
      if (!email) {
        rrErr("createSignupProfileDoc: no email found", { user });
        return false;
      }

      const docId = profileDocIdForEmail(email, false);
      const now = firebase.firestore.Timestamp.now();
      const local = rrGetLocalProfileState();

      return writeProfileDoc(docId, {
        uid: user.uid,
        name: fullName || user.displayName || "",
        email,
        accountCreated: now,
        lastSignedIn: now,
        verified: false,
        gender: rrCleanGender(local.gender),
        preferences: {
          favoriteTags: rrNormalizeTags(local.favoriteTags)
        }
      }, "signup");
    }

    async function syncProfileDocForUser(user, emailHint = "") {
      if (!user) {
        rrWarn("syncProfileDocForUser: missing user");
        return false;
      }

      await waitForAuthReady(user, 6000);

      const email = getEmailForProfile(user, emailHint);
      if (!email) {
        rrErr("syncProfileDocForUser: no email found", { user });
        return false;
      }

      const verified = !!user.emailVerified;
      const docId = profileDocIdForEmail(email, verified);
      const now = firebase.firestore.Timestamp.now();

      const existing = await getExistingProfileDataForEmail(email).catch(err => {
        rrWarn("existing profile lookup failed", {
          email,
          code: err && err.code,
          message: err && err.message
        });
        return null;
      });

      if (!existing) {
        const local = rrGetLocalProfileState();
        return writeProfileDoc(docId, {
          uid: user.uid,
          name: user.displayName || "",
          email,
          verified,
          gender: rrCleanGender(local.gender),
          preferences: {
            favoriteTags: rrNormalizeTags(local.favoriteTags)
          },
          accountCreated: now,
          lastSignedIn: now
        }, "sync-create");
      }

      return writeProfileDoc(docId, {
        uid: user.uid,
        lastSignedIn: now
      }, "sync-touch");
    }

    async function migrateProfileDocToVerifiedIfNeeded(user) {
      if (!user || !user.email || !user.emailVerified) return false;

      const email = rrCleanEmail(user.email);
      const unverifiedId = profileDocIdForEmail(email, false);
      const verifiedId = profileDocIdForEmail(email, true);

      rrDbg("migrateProfileDocToVerifiedIfNeeded", { email, unverifiedId, verifiedId });

      try {
        const unSnap = await db.collection("Profiles").doc(unverifiedId).get();
        if (!unSnap.exists) {
          rrDbg("no unverified doc found, syncing verified doc instead");
          await syncProfileDocForUser(user, email);
          return true;
        }

        const data = unSnap.data() || {};
        const now = firebase.firestore.Timestamp.now();

        const ok = await writeProfileDoc(verifiedId, {
          ...data,
          uid: user.uid,
          email,
          verified: true,
          migratedAt: now,
          lastSignedIn: now
        }, "migrate-to-verified");

        if (ok) {
          await db.collection("Profiles").doc(unverifiedId).delete().catch(err => {
            rrWarn("delete unverified doc failed", {
              email,
              code: err && err.code,
              message: err && err.message
            });
          });
        }

        return ok;
      } catch (e) {
        rrErr("migrateProfileDocToVerifiedIfNeeded failed", {
          email,
          code: e && e.code,
          message: e && e.message,
          err: e
        });
        return false;
      }
    }

    async function updateProfileLastSaved(user) {
      if (!user) return false;
      const email = getEmailForProfile(user);
      if (!email) {
        rrErr("updateProfileLastSaved: no email");
        return false;
      }

      const docId = profileDocIdForEmail(email, !!user.emailVerified);
      return writeProfileDoc(docId, {
        lastSaved: firebase.firestore.Timestamp.now()
      }, "lastSaved");
    }

    async function updateProfileLastLoaded(user) {
      if (!user) return false;
      const email = getEmailForProfile(user);
      if (!email) {
        rrErr("updateProfileLastLoaded: no email");
        return false;
      }

      const docId = profileDocIdForEmail(email, !!user.emailVerified);
      return writeProfileDoc(docId, {
        lastLoaded: firebase.firestore.Timestamp.now()
      }, "lastLoaded");
    }

    window.RRProfilesDebug = {
      logCurrentUser() {
        const u = firebase.auth().currentUser;
        rrDbg("currentUser", {
          uid: u && u.uid,
          email: u && u.email,
          verified: u && u.emailVerified,
          providerData: u && u.providerData
        });
      },
      logInputs() {
        rrDbg("inputs", {
          signinEmail: emailSigninInput && emailSigninInput.value,
          signupEmail: emailSignupInput && emailSignupInput.value,
          rrLastAuthEmail
        });
      },
      async testSync() {
        const u = firebase.auth().currentUser;
        rrDbg("testSync start");
        if (!u) return rrWarn("testSync: no current user");
        const email = getEmailForProfile(u);
        rrDbg("testSync using email", email);
        await syncProfileDocForUser(u, email);
        rrDbg("testSync done");
      },
      async testCreateSignupDoc() {
        const u = firebase.auth().currentUser;
        rrDbg("testCreateSignupDoc start");
        if (!u) return rrWarn("testCreateSignupDoc: no current user");
        const email = getEmailForProfile(u);
        await createSignupProfileDoc(u, u.displayName || "", email);
        rrDbg("testCreateSignupDoc done");
      },
      async testSaveStamp() {
        const u = firebase.auth().currentUser;
        rrDbg("testSaveStamp start");
        if (!u) return rrWarn("testSaveStamp: no current user");
        await updateProfileLastSaved(u);
        rrDbg("testSaveStamp done");
      },
      async testLoadStamp() {
        const u = firebase.auth().currentUser;
        rrDbg("testLoadStamp start");
        if (!u) return rrWarn("testLoadStamp: no current user");
        await updateProfileLastLoaded(u);
        rrDbg("testLoadStamp done");
      },
      async readDocs() {
        const u = firebase.auth().currentUser;
        if (!u) return rrWarn("readDocs: no current user");
        const email = getEmailForProfile(u);
        rrDbg("readDocs email", email);
        const a = await db.collection("Profiles").doc(profileDocIdForEmail(email, true)).get().catch(e => ({ exists: false, error: e }));
        const b = await db.collection("Profiles").doc(profileDocIdForEmail(email, false)).get().catch(e => ({ exists: false, error: e }));
        rrDbg("verified doc", a && a.exists ? a.data() : null);
        rrDbg("unverified doc", b && b.exists ? b.data() : null);
      },
      get genderText() {
        return window.RRGenderText;
      }
    };
    window.RRProfiles = window.RRProfilesDebug;

    function rrBindPrefsUI() {
      rrSetGenderGlobals("unspecified");

      if (prefGenderSelect && !prefGenderSelect.dataset.rrBound) {
        prefGenderSelect.dataset.rrBound = "1";
        prefGenderSelect.value = prefGenderSelect.value || "unspecified";
        prefGenderSelect.addEventListener("change", () => {
          rrSetGenderGlobals(prefGenderSelect.value);
        });
      }

      if (prefTagsHost && !prefTagsHost.dataset.rrBound) {
        prefTagsHost.dataset.rrBound = "1";
      }

      if (prefSaveBtn && !prefSaveBtn.dataset.rrBound) {
        prefSaveBtn.dataset.rrBound = "1";
        prefSaveBtn.addEventListener("click", async () => {
          const u = firebase.auth().currentUser;
          if (!u) {
            rrSetPrefsStatus("Sign in first.", true);
            return;
          }

          try {
            const before = rrGetLocalProfileState();
            const after = rrGetPrefsFromUI();
            if (rrPrefsEqual(before, after)) {
              rrSetPrefsStatus("No changes to save.");
              rrDbg("preferences save skipped, nothing changed");
              return;
            }

            const email = getEmailForProfile(u);
            const docId = profileDocIdForEmail(email, !!u.emailVerified);
            await db.collection("Profiles").doc(docId).set({
              gender: after.gender,
              preferences: {
                favoriteTags: after.favoriteTags
              },
              preferencesUpdatedAt: firebase.firestore.Timestamp.now()
            }, { merge: true });

            rrWriteLocalProfileState({
              uid: u.uid,
              email: u.email || email,
              name: u.displayName || "",
              verified: !!u.emailVerified,
              gender: after.gender,
              favoriteTags: after.favoriteTags
            });

            rrApplyProfileStateToUI(after);
            rrSetPrefsStatus("Preferences saved.");
          } catch (e) {
            rrErr("preferences save failed:", e);
            rrSetPrefsStatus("Save failed.", true);
          }
        });
      }

      rrRenderTagPicker();
    }

    function rrRenderTagPicker() {
      if (!prefTagsHost) return null;

      let host = document.getElementById("rr-tag-picker");
      if (host) return host;

      const allTags = Array.isArray(window.RRAllTags) ? window.RRAllTags : [];
      if (!allTags.length) {
        rrWarn("No tags found. Keeping textarea fallback.");
        prefTagsHost.style.display = "block";
        return null;
      }

      prefTagsHost.style.display = "none";

      host = document.createElement("div");
      host.id = "rr-tag-picker";
      host.style.display = "grid";
      host.style.gridTemplateColumns = "repeat(auto-fit, minmax(140px, 1fr))";
      host.style.gap = "8px";
      host.style.marginTop = "10px";
      host.style.maxHeight = "260px";
      host.style.overflow = "auto";
      host.style.padding = "8px";
      host.style.border = "1px solid #333";
      host.style.borderRadius = "8px";
      host.style.background = "#1f1f1f";
      host.style.color = "#dedede";

      const title = document.createElement("div");
      title.style.gridColumn = "1 / -1";
      title.style.fontWeight = "bold";
      title.textContent = "Choose your favourite tags";
      host.appendChild(title);

      for (const tag of allTags) {
        const label = document.createElement("label");
        label.style.display = "flex";
        label.style.alignItems = "center";
        label.style.gap = "8px";
        label.style.cursor = "pointer";
        label.style.userSelect = "none";

        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.value = tag;
        cb.dataset.rrTagValue = tag;

        const span = document.createElement("span");
        span.textContent = tag;

        label.appendChild(cb);
        label.appendChild(span);
        host.appendChild(label);
      }

      prefTagsHost.parentNode.insertBefore(host, prefTagsHost);
      return host;
    }

    async function unifiedAuthHandler(user) {
      rrDbg("auth state changed", {
        user: !!user,
        uid: user && user.uid,
        email: user && user.email,
        verified: user && user.emailVerified,
        path: currentPath
      });

      if (!user) {
        rrDbg("signed out state");
        if (!rrVerificationPending) handleSignedOut();

        if (!publicPages.includes(currentPath)) {
          const target = window.location.pathname + window.location.search + window.location.hash;
          rrWarn("redirecting to login:", target);
          window.location.replace("/settings/login.html?redirect=" + encodeURIComponent(target));
        }
        return;
      }

      try {
        await user.getIdToken(true);
        await user.reload();
      } catch (e) {
        rrWarn("refresh auth failed:", e);
      }

      const justSignedUp = sessionStorage.getItem("rr_just_signed_up") === "1";

      if (!user.emailVerified) {
        rrDbg("unverified user", { uid: user.uid, email: user.email });

        if (justSignedUp) {
          rrVerificationPending = true;
          return;
        }

        try { await firebase.auth().signOut(); } catch (e) { rrWarn("Auto sign-out failed:", e); }
        if (!rrVerificationPending) handleSignedOut();

        if (!publicPages.includes(currentPath)) {
          const target = window.location.pathname + window.location.search + window.location.hash;
          rrWarn("redirecting unverified user to login:", target);
          window.location.replace("/settings/login.html?redirect=" + encodeURIComponent(target));
        }
        return;
      }

      rrDbg("verified user", { uid: user.uid, email: user.email });
      rrVerificationPending = false;
      await handleSignedIn(user);
    }

    firebase.auth().onAuthStateChanged(async (u) => {
      try {
        await unifiedAuthHandler(u);
      } catch (e) {
        rrErr("unifiedAuthHandler error:", e);
        handleSignedOut();
      }
    });

    if (signUpBtn) {
      signUpBtn.addEventListener("click", async () => {
        const fullName = (nameSignupInput && nameSignupInput.value || "").trim();
        const email = (emailSignupInput && emailSignupInput.value || "").trim();
        const pwd = (passwordSignupInput && passwordSignupInput.value || "");
        if (errorSignupMsg) errorSignupMsg.textContent = "";

        if (!termsCheckbox || !termsCheckbox.checked) {
          if (errorSignupMsg) errorSignupMsg.textContent = "You must accept the Terms & Conditions to sign up.";
          return;
        }

        if (!fullName || !email || !pwd) {
          if (errorSignupMsg) errorSignupMsg.textContent = "Enter name, email and password.";
          return;
        }

        try {
          rrLastAuthEmail = email;
          rrDbg("SIGN UP clicked", { email, fullName });

          const cred = await firebase.auth().createUserWithEmailAndPassword(email, pwd);
          const user = cred.user;

          rrVerificationPending = true;
          sessionStorage.setItem("rr_just_signed_up", "1");

          await waitForAuthReady(user, 6000);

          rrDbg("SIGN UP success", { uid: user.uid, email: user.email, verified: user.emailVerified });

          try { await user.updateProfile({ displayName: fullName }); } catch (e) { rrWarn("updateProfile failed:", e); }
          try { await db.collection("userdata").doc(user.uid).set({ fullName: fullName }, { merge: true }); } catch (e) { rrWarn("saving userdata failed:", e); }

          const ok1 = await createSignupProfileDoc(user, fullName, email);
          const ok2 = await syncProfileDocForUser(user, email);
          rrDbg("SIGN UP profile results", { createSignupProfileDoc: ok1, syncProfileDocForUser: ok2 });

          try { await user.sendEmailVerification(); } catch (e) { rrWarn("sendEmailVerification:", e); }

          showVerifyWindow(user, "Verification email sent. Check your inbox.");

          setTimeout(() => sessionStorage.removeItem("rr_just_signed_up"), 10000);
        } catch (e) {
          rrErr("signup error:", e);
          rrVerificationPending = false;

          if (errorSignupMsg) {
            if (e.code === "auth/email-already-in-use") {
              errorSignupMsg.textContent = "Email already used, try to Sign IN";
            } else if (e.message && e.message.toLowerCase().includes("network error")) {
              errorSignupMsg.textContent = "There is a network issue, try again later.";
            } else {
              errorSignupMsg.textContent = e.message || "Signup failed.";
            }
          }
        }
      });
    }

    if (signInBtn) {
      signInBtn.addEventListener("click", async () => {
        const email = (emailSigninInput && emailSigninInput.value || "").trim();
        const pwd = (passwordSigninInput && passwordSigninInput.value) || "";
        if (errorLoginMsg) errorLoginMsg.textContent = "";

        try {
          rrLastAuthEmail = email;
          rrDbg("SIGN IN clicked", { email });

          const cred = await firebase.auth().signInWithEmailAndPassword(email, pwd);
          const user = cred.user;

          await waitForAuthReady(user, 6000);

          if (user.emailVerified) {
            rrDbg("SIGN IN verified", { uid: user.uid, email: user.email });
            console.log("Verified User");

            await migrateProfileDocToVerifiedIfNeeded(user).catch(e => rrWarn("migrateProfileDocToVerifiedIfNeeded signIn", e));
            await syncProfileDocForUser(user, email).catch(e => rrWarn("syncProfileDocForUser signIn", e));
            await rrRefreshProfileFromCloudIfChanged(user).catch(e => rrWarn("rrRefreshProfileFromCloudIfChanged signIn", e));
            if (window.RRPlay && typeof window.RRPlay.syncFromCloudIfChanged === "function") {
              await window.RRPlay.syncFromCloudIfChanged(user).catch(e => rrWarn("RRPlay sync failed:", e));
            }

            rrVerificationPending = false;

            const params = new URLSearchParams(window.location.search);
            const redirect = params.get("redirect");
            if (redirect) {
              try { window.location.replace(decodeURIComponent(redirect)); } catch (e) { window.location.href = "/"; }
            } else {
              await handleSignedIn(user);
            }
          } else {
            rrDbg("SIGN IN unverified", { uid: user.uid, email: user.email });
            console.log("Unverified User");

            try { await user.sendEmailVerification(); } catch (e) { rrWarn("sendEmailVerification:", e); }
            await syncProfileDocForUser(user, email).catch(e => rrWarn("syncProfileDocForUser unverified signIn", e));

            rrVerificationPending = true;
            sessionStorage.setItem("rr_just_signed_up", "1");
            setTimeout(() => sessionStorage.removeItem("rr_just_signed_up"), 10000);

            showVerifyWindow(user, "Verification email sent. Check your inbox.");
          }
        } catch (e) {
          rrErr("signin error", e);
          if (errorLoginMsg) {
            if (["auth/invalid-email", "auth/user-not-found", "auth/wrong-password"].includes(e.code)) {
              errorLoginMsg.textContent = "Incorrect email or password.";
            } else if (e.code === "auth/user-disabled") {
              errorLoginMsg.textContent = "Your account has been disabled, Contact Support: therrweb@gmail.com";
            } else if (e.message && e.message.toLowerCase().includes("network error")) {
              errorLoginMsg.textContent = "There is a network issue, try again later.";
            } else {
              errorLoginMsg.textContent = e.message || "Sign-in failed.";
            }
          }
        }
      });
    }

    if (forgotPasswordBtn) {
      forgotPasswordBtn.addEventListener("click", async () => {
        const email = (emailSigninInput && emailSigninInput.value || "").trim();
        if (!email) {
          if (errorLoginMsg) errorLoginMsg.textContent = "Enter your email to reset password.";
          return;
        }

        try {
          rrLastAuthEmail = email;
          rrDbg("FORGOT PASSWORD clicked", { email });

          await firebase.auth().sendPasswordResetEmail(email);

          try { await firebase.auth().signOut(); } catch (_) {}

          alert("Reset email sent. Check your inbox (and spam). You were signed out. After resetting your password, sign in again. If your account is unverified you will be required to verify your email.");
          if (errorLoginMsg) errorLoginMsg.textContent = "";
        } catch (e) {
          rrErr("Reset password error:", e);
          if (errorLoginMsg) {
            if (e.code === "auth/user-not-found") {
              errorLoginMsg.textContent = "No account found with that email.";
            } else {
              errorLoginMsg.textContent = "Network issue, try again later.";
            }
          }
        }
      });
    }

    if (changePasswordBtn) {
      changePasswordBtn.addEventListener("click", () => {
        const u = firebase.auth().currentUser;
        if (u) {
          rrDbg("CHANGE PASSWORD clicked", { uid: u.uid, email: u.email });
          firebase.auth().sendPasswordResetEmail(u.email)
            .then(() => alert("Reset email sent."))
            .catch(() => {
              if (errorLoginMsg) errorLoginMsg.textContent = "Network issue, try again later.";
            });
        }
      });
    }

    if (deleteAccountBtn) {
      deleteAccountBtn.addEventListener("click", async () => {
        const u = firebase.auth().currentUser;
        if (!u) return;
        if (!confirm("Delete account AND all your cloud data?")) return;

        try {
          const uid = u.uid;
          await db.collection("userdata").doc(uid).delete().catch(() => {});
          await deleteProfileDocsForEmail(u.email || "").catch(e => rrWarn("delete profiles failed", e));
          await u.delete();
          alert("Deleted account & data.");
          location.reload();
        } catch (e) {
          rrErr("Error deleting account & data:", e);
          if (e && e.code === "auth/requires-recent-login") {
            alert("Unable to delete: please sign in again and try delete.");
          } else {
            alert("Error deleting: " + (e && e.message ? e.message : "Unknown error"));
          }
        }
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", async () => {
        const u = firebase.auth().currentUser;
        if (!u) return alert("Sign in first.");
        try {
          rrDbg("SAVE clicked", { uid: u.uid, email: u.email, verified: u.emailVerified });

          await db.collection("userdata").doc(u.uid)
            .set(Object.fromEntries(Object.entries(localStorage)), { merge: true });

          await updateProfileLastSaved(u).catch(e => rrWarn("updateProfileLastSaved failed", e));
          alert("Data saved!");
        } catch (e) {
          rrErr("Save failed:", e);
          alert("Save failed, try again.");
        }
      });
    }

    if (loadBtn) {
      loadBtn.addEventListener("click", async () => {
        const u = firebase.auth().currentUser;
        if (!u) return alert("Sign in first.");
        try {
          rrDbg("LOAD clicked", { uid: u.uid, email: u.email, verified: u.emailVerified });

          const snap = await db.collection("userdata").doc(u.uid).get();
          if (!snap.exists) throw new Error("No userdata document");

          localStorage.clear();
          Object.entries(snap.data()).forEach(([k, v]) => localStorage.setItem(k, v));

          await updateProfileLastLoaded(u).catch(e => rrWarn("updateProfileLastLoaded failed", e));

          alert("Data loaded!");
          location.reload();
        } catch (e) {
          rrErr("Load failed:", e);
          alert("Load failed, try again.");
        }
      });
    }

    if (signOutBtn) {
      signOutBtn.addEventListener("click", () => {
        rrDbg("SIGN OUT clicked");
        rrVerificationPending = false;
        firebase.auth().signOut()
          .then(() => location.reload())
          .catch(e => { rrErr(e); alert("Sign-out failed."); });
      });
    }

    if (clearLocalBtn) {
      clearLocalBtn.addEventListener("click", () => {
        if (confirm("Clear all localStorage?")) {
          localStorage.clear();
          alert("Cleared.");
        }
      });
    }

    if (clearFirestoreBtn) {
      clearFirestoreBtn.addEventListener("click", async () => {
        const u = firebase.auth().currentUser;
        if (!u) return alert("Sign in first.");
        if (!confirm("Delete cloud data?")) return;
        try {
          await db.collection("userdata").doc(u.uid).delete();
          alert("Cloud data deleted.");
        } catch (e) {
          rrErr("Delete cloud data failed:", e);
          alert("Delete failed.");
        }
      });
    }

    rrDbg("script fully loaded");
  }

  startRRProfiles().catch((e) => {
    rrErr("boot crashed:", e);
  });

  // --------- Theme / disguise / r-touch / toolbar JS (id-based) ----------
const faviconLink         = document.querySelector("link[rel='icon']");
const shortcutFaviconLink = document.querySelector("link[rel='shortcut icon']");
const defaultTitle        = document.title;
const defaultIcon         = faviconLink?.href || "";

const PRESETS = {
  none:   { title: defaultTitle, icon: defaultIcon },
  google: {
    title: "Google",
    icon:  "https://pensiontransferspecialist.co.uk/wp-content/uploads/2021/10/Google-Workspace-Logo.png"
  },
  teams: {
    title: "Microsoft Teams",
    icon:  "https://static2.sharepointonline.com/files/fabric/assets/brand-icons/product/svg/teams_48x1.svg"
  }
};

function applyTheme(theme) {
  document.title = theme.title;
  if (faviconLink)         faviconLink.href         = theme.icon;
  if (shortcutFaviconLink) shortcutFaviconLink.href = theme.icon;
}

let savedTheme = {};
try {
  savedTheme = JSON.parse(localStorage.getItem("siteTheme")) || {};
} catch {
  savedTheme = {};
}

// Apply on load
if (savedTheme.mode === "custom") {
  applyTheme({ title: savedTheme.title, icon: savedTheme.icon });
} else if (savedTheme.mode) {
  applyTheme(PRESETS[savedTheme.mode] || PRESETS.none);
} else {
  applyTheme(PRESETS.none);
}

// Wire up the single disguise-mode block (now id-based)
(function wireDisguiseMode() {
  const block = document.getElementById("disguise-mode");
  if (!block) return;

  const radios     = block.querySelectorAll("input[name='siteTheme']");
  const customOpts = document.getElementById("custom-options");
  const titleIn    = document.getElementById("custom-title-input");
  const iconIn     = document.getElementById("custom-icon-input");

  // Initialize UI
  if (savedTheme.mode) {
    const sel = block.querySelector(`input[name="siteTheme"][value="${savedTheme.mode}"]`);
    if (sel) sel.checked = true;
    if (customOpts) customOpts.style.display = (savedTheme.mode === "custom") ? "block" : "none";
    if (savedTheme.mode === "custom" && titleIn) titleIn.value = savedTheme.title || "";
  }

  // Radio change handler
  radios.forEach(radio => radio.addEventListener("change", () => {
    const mode = radio.value;
    if (mode === "custom") {
      if (customOpts) customOpts.style.display = "block";
      savedTheme = { mode:"custom", title: defaultTitle, icon: defaultIcon };
    } else {
      if (customOpts) customOpts.style.display = "none";
      applyTheme(PRESETS[mode] || PRESETS.none);
      savedTheme = { mode };
    }
    localStorage.setItem("siteTheme", JSON.stringify(savedTheme));
  }));

  // Custom title live-update
  if (titleIn) {
    titleIn.addEventListener("input", () => {
      const checkedMode = block.querySelector('input[name="siteTheme"]:checked')?.value;
      if (checkedMode === "custom") {
        savedTheme.title = titleIn.value || defaultTitle;
        applyTheme({ title: savedTheme.title, icon: savedTheme.icon });
        localStorage.setItem("siteTheme", JSON.stringify(savedTheme));
      }
    });
  }

  // Custom icon file handler
  if (iconIn) {
    iconIn.addEventListener("change", () => {
      const checkedMode = block.querySelector('input[name="siteTheme"]:checked')?.value;
      if (checkedMode === "custom" && iconIn.files.length) {
        const reader = new FileReader();
        reader.onload = () => {
          savedTheme.icon = reader.result;
          applyTheme({ title: savedTheme.title, icon: savedTheme.icon });
          localStorage.setItem("siteTheme", JSON.stringify(savedTheme));
        };
        reader.readAsDataURL(iconIn.files[0]);
      }
    });
  }
})(); // end wireDisguiseMode

// — R Touch toggle (single toggle id)
(function wireRTouch() {
  const rtToggle = document.getElementById("r-touch-toggle");
  if (!rtToggle) return;

  // sync UI from storage
  function syncToggle() {
    const on = localStorage.getItem("r-touch") === "on";
    rtToggle.checked = on;
  }
  syncToggle();

  rtToggle.addEventListener("change", () => {
    localStorage.setItem("r-touch", rtToggle.checked ? "on" : "off");
    window.dispatchEvent(new Event("r-touch-changed"));
  });

  // reflect external changes
  window.addEventListener("r-touch-changed", syncToggle);
})(); // end wireRTouch

// — Toolbar-pos radios (single container id)
(function wireToolbarPos() {
  const toolbarContainer = document.getElementById("toolbar-selector");
  if (!toolbarContainer) return;

  const toolbarRadios = toolbarContainer.querySelectorAll("input[name='toolbar-pos']");
  if (!toolbarRadios || toolbarRadios.length === 0) return;

  function syncAllRadios() {
    const saved = localStorage.getItem("toolbar-pos") || "right";
    toolbarRadios.forEach(r => r.checked = (r.value === saved));
  }
  // init state
  syncAllRadios();

  // when any radio changes
  toolbarRadios.forEach(radio => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      localStorage.setItem("toolbar-pos", radio.value);
      window.dispatchEvent(new Event("toolbar-pos-changed"));
    });
  });

  // re-sync listener
  window.addEventListener("toolbar-pos-changed", syncAllRadios);
})(); // end wireToolbarPos

// End of updated ID-based wiring
}); // end DOMContentLoaded

function myFunction() {
    var x = document.getElementById("Navbar");
    if (x.className === "navbar") {
      x.className += " responsive";
    } else {
      x.className = "navbar";
    }
  }
