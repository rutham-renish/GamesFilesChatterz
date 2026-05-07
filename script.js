// ---------------- auth, signup/signin, delete, save/load, signout (account features + Profiles) ----------------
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

    let rrLastAuthEmail = "";
    let verifyPoll = null;
    let resendTimer = null;
    let rrVerificationPending = false;

    function rrCleanEmail(v) {
      return String(v || "").trim().toLowerCase();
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

    async function writeProfileDoc(docId, data, label) {
      if (!docId) {
        rrWarn(`${label}: missing docId`, data);
        return false;
      }
      try {
        rrDbg(`${label}: writing`, { docId, keys: Object.keys(data || {}) });
        await db.collection("Profiles").doc(docId).set(data, { merge: true });
        rrDbg(`${label}: write OK`, docId);
        return true;
      } catch (e) {
        rrErr(`${label}: write FAILED`, {
          docId,
          code: e && e.code,
          message: e && e.message,
          err: e
        });
        return false;
      }
    }

    async function deleteProfileDocsForEmail(email) {
      const e = rrCleanEmail(email);
      if (!e) {
        rrWarn("deleteProfileDocsForEmail: missing email");
        return;
      }
      rrDbg("deleteProfileDocsForEmail", e);
      await Promise.all([
        db.collection("Profiles").doc(profileDocIdForEmail(e, true)).delete().catch(() => {}),
        db.collection("Profiles").doc(profileDocIdForEmail(e, false)).delete().catch(() => {})
      ]);
    }

    async function getExistingProfileDataForEmail(email) {
      const e = rrCleanEmail(email);
      if (!e) return null;

      rrDbg("getExistingProfileDataForEmail", e);

      const verifiedId = profileDocIdForEmail(e, true);
      const unverifiedId = profileDocIdForEmail(e, false);

      const verifiedSnap = await db.collection("Profiles").doc(verifiedId).get().catch(err => {
        rrWarn("verified profile get failed", {
          email: e,
          code: err && err.code,
          message: err && err.message
        });
        return null;
      });
      if (verifiedSnap && verifiedSnap.exists) return verifiedSnap.data() || {};

      const unverifiedSnap = await db.collection("Profiles").doc(unverifiedId).get().catch(err => {
        rrWarn("unverified profile get failed", {
          email: e,
          code: err && err.code,
          message: err && err.message
        });
        return null;
      });
      if (unverifiedSnap && unverifiedSnap.exists) return unverifiedSnap.data() || {};

      return null;
    }

    // ---------- PREFERENCES ----------
    const RR_PREFS_STORAGE_KEY = "rr_preferences";

    function rrPrefsLog(...args) {
      console.log("[PREFS]", ...args);
    }

    function rrPrefsWarn(...args) {
      console.warn("[PREFS]", ...args);
    }

    function rrPrefsErr(...args) {
      console.error("[PREFS]", ...args);
    }

    function rrCleanPrefsGender(value) {
      const v = String(value || "").trim().toLowerCase();
      if (v === "male" || v === "female" || v === "unspecified") return v;
      return "unspecified";
    }

    function rrCleanPrefsTags(value) {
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

    function rrNormalizePrefs(input) {
      const src = input && typeof input === "object" ? input : {};
      return {
        gender: rrCleanPrefsGender(src.gender),
        favoriteTags: rrCleanPrefsTags(src.favoriteTags)
      };
    }

    function rrReadLocalPrefs() {
      try {
        const raw = localStorage.getItem(RR_PREFS_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        const prefs = rrNormalizePrefs(parsed);
        rrPrefsLog("read local prefs", prefs);
        return prefs;
      } catch (e) {
        rrPrefsWarn("read local prefs failed:", e);
        return null;
      }
    }

    function rrWriteLocalPrefs(prefs) {
      const clean = rrNormalizePrefs(prefs);
      localStorage.setItem(RR_PREFS_STORAGE_KEY, JSON.stringify(clean));
      rrPrefsLog("wrote local prefs", clean);
      return clean;
    }

    function rrGetPrefsElements() {
      return {
        gender: document.getElementById("pref-gender"),
        tags: document.getElementById("pref-tags"),
        saveBtn: document.getElementById("save-preferences-btn"),
        status: document.getElementById("pref-status")
      };
    }

    function rrGetPrefsFromUI() {
      const els = rrGetPrefsElements();
      const gender = rrCleanPrefsGender(els.gender ? els.gender.value : "unspecified");

      const rawTags = els.tags ? String(els.tags.value || "") : "";
      const favoriteTags = rawTags
        .split(/[\n,]/g)
        .map(s => s.trim())
        .filter(Boolean);

      const prefs = rrNormalizePrefs({ gender, favoriteTags });
      rrPrefsLog("read prefs from UI", prefs);
      return prefs;
    }

    function rrApplyPrefsToUI(prefs) {
      const clean = rrNormalizePrefs(prefs);
      const els = rrGetPrefsElements();

      if (els.gender) els.gender.value = clean.gender;
      if (els.tags) els.tags.value = clean.favoriteTags.join(", ");

      rrPrefsLog("applied prefs to UI", clean);
    }

    function rrSetPrefsStatus(message, isError = false) {
      const els = rrGetPrefsElements();
      if (!els.status) return;
      els.status.textContent = message || "";
      els.status.style.color = isError ? "crimson" : "inherit";
    }

    function rrPrefsEqual(a, b) {
      const x = rrNormalizePrefs(a);
      const y = rrNormalizePrefs(b);
      return (
        x.gender === y.gender &&
        JSON.stringify(x.favoriteTags) === JSON.stringify(y.favoriteTags)
      );
    }

    async function rrLoadPrefsFromCloud(user) {
      if (!user) return null;

      const email = getEmailForProfile(user);
      if (!email) {
        rrPrefsWarn("load from cloud: no email");
        return null;
      }

      const verifiedId = profileDocIdForEmail(email, true);
      const unverifiedId = profileDocIdForEmail(email, false);

      rrPrefsLog("loading prefs from cloud", { email, verifiedId, unverifiedId });

      async function readDoc(docId) {
        try {
          const snap = await db.collection("Profiles").doc(docId).get({ source: "server" });
          if (!snap.exists) return null;
          return snap.data() || null;
        } catch (e) {
          rrPrefsWarn("server read failed for doc:", docId, e);
          try {
            const snap2 = await db.collection("Profiles").doc(docId).get();
            if (!snap2.exists) return null;
            return snap2.data() || null;
          } catch (e2) {
            rrPrefsWarn("fallback read failed for doc:", docId, e2);
            return null;
          }
        }
      }

      const verifiedData = await readDoc(verifiedId);
      if (verifiedData && verifiedData.preferences) {
        const prefs = rrNormalizePrefs(verifiedData.preferences);
        rrPrefsLog("loaded prefs from verified profile", prefs);
        return prefs;
      }

      const unverifiedData = await readDoc(unverifiedId);
      if (unverifiedData && unverifiedData.preferences) {
        const prefs = rrNormalizePrefs(unverifiedData.preferences);
        rrPrefsLog("loaded prefs from unverified profile", prefs);
        return prefs;
      }

      rrPrefsLog("no cloud prefs found");
      return null;
    }

    async function rrSavePrefsToCloud(user, prefs) {
      if (!user) throw new Error("No current user");
      const email = getEmailForProfile(user);
      if (!email) throw new Error("No email available");

      const clean = rrNormalizePrefs(prefs);
      const docId = profileDocIdForEmail(email, !!user.emailVerified);
      const now = firebase.firestore.Timestamp.now();

      rrPrefsLog("saving prefs to cloud", { docId, clean });

      await db.collection("Profiles").doc(docId).set({
        preferences: {
          gender: clean.gender,
          favoriteTags: clean.favoriteTags
        },
        preferencesUpdatedAt: now
      }, { merge: true });

      return clean;
    }

    async function rrRefreshPrefsForUser(user) {
      rrPrefsLog("refresh prefs start");

      const cloudPrefs = await rrLoadPrefsFromCloud(user);
      const localPrefs = rrReadLocalPrefs();
      const currentPrefs = cloudPrefs || localPrefs || rrGetPrefsFromUI() || {
        gender: "unspecified",
        favoriteTags: []
      };

      const clean = rrNormalizePrefs(currentPrefs);
      rrWriteLocalPrefs(clean);
      rrApplyPrefsToUI(clean);
      rrPrefsLog("refresh prefs done", clean);

      return clean;
    }

    function rrBindPrefsUI() {
      const els = rrGetPrefsElements();
      if (els.saveBtn && !els.saveBtn.dataset.rrBound) {
        els.saveBtn.dataset.rrBound = "1";
        els.saveBtn.addEventListener("click", async () => {
          const user = firebase.auth().currentUser;
          if (!user) {
            rrSetPrefsStatus("Sign in first.", true);
            return;
          }

          try {
            const prefs = rrGetPrefsFromUI();
            const before = rrReadLocalPrefs();

            if (before && rrPrefsEqual(before, prefs)) {
              rrSetPrefsStatus("No changes to save.");
              rrPrefsLog("save skipped because nothing changed");
              return;
            }

            const saved = await rrSavePrefsToCloud(user, prefs);
            rrWriteLocalPrefs(saved);
            rrApplyPrefsToUI(saved);
            rrSetPrefsStatus("Preferences saved.");
            rrPrefsLog("save complete", saved);
          } catch (e) {
            rrPrefsErr("save failed:", e);
            rrSetPrefsStatus("Save failed.", true);
          }
        });
      }
    }

    rrBindPrefsUI();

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

      return writeProfileDoc(docId, {
        name: fullName || (user && user.displayName) || "",
        email,
        uid: user.uid,
        accountCreated: now,
        lastSignedIn: now,
        verified: false,
        preferences: rrNormalizePrefs(rrReadLocalPrefs() || rrGetPrefsFromUI() || {
          gender: "unspecified",
          favoriteTags: []
        })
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

      const payload = {
        name: user.displayName || (existing && existing.name) || "",
        email,
        uid: user.uid,
        lastSignedIn: now,
        verified
      };

      if (existing && existing.accountCreated) payload.accountCreated = existing.accountCreated;
      if (existing && existing.preferences) payload.preferences = rrNormalizePrefs(existing.preferences);
      if (!payload.preferences) payload.preferences = rrNormalizePrefs(rrReadLocalPrefs() || {
        gender: "unspecified",
        favoriteTags: []
      });

      return writeProfileDoc(docId, payload, "sync");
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
          name: user.displayName || data.name || "",
          email,
          uid: user.uid,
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
        if (userEmailSpan) userEmailSpan.textContent = user.email;
        if (userUidSpan) userUidSpan.textContent = user.uid;

        await syncProfileDocForUser(user, user.email);
        await rrRefreshPrefsForUser(user);

        rrDbg("handleSignedIn complete", { uid: user.uid, email: user.email, verified: user.emailVerified });
      } catch (e) {
        rrErr("handleSignedIn error:", e);
        handleSignedOut();
      }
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

    rrDbg("auth listener attached");

    // ---------- SIGN UP ----------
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
            await rrRefreshPrefsForUser(user).catch(e => rrWarn("rrRefreshPrefsForUser signIn", e));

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

(function(){
  // Only act if inside an iframe and there's a parent (the bookmarklet environment).
  if (!window.parent || window.parent === window) return;

  // For security you can replace '*' with the exact origin of the host page that will embed the iframe,
  // but bookmarklets may run on many origins so '*' is used by default:
  const parentOrigin = '*'; // or 'https://example.com' for stricter checks

  // small debounce + lastSent map to avoid echo loops and spamming
  const lastSent = new Map(); // key -> lastValueSent
  const sendQueue = new Map(); // key -> timeoutId

  function safePostToParent(msg) {
    try {
      window.parent.postMessage(msg, parentOrigin);
    } catch (e) {
      // swallow — parent may not be reachable
    }
  }

  // Publish a local change to the parent (outer bookmarklet)
  function publishLocalChange(key, value) {
    try {
      // normalize value to string (localStorage stores strings)
      let v = value;
      if (typeof v === 'object' && v !== null) {
        try { v = JSON.stringify(v); } catch(e){ v = String(v); }
      } else if (v !== null && v !== undefined) {
        v = String(v);
      } else {
        v = null;
      }

      // avoid sending duplicates
      const last = lastSent.get(key);
      if (last === v) return;

      // tiny debounce: if many writes to same key, coalesce to one
      if (sendQueue.has(key)) {
        clearTimeout(sendQueue.get(key));
      }
      const t = setTimeout(() => {
        sendQueue.delete(key);
        lastSent.set(key, v);
        safePostToParent({ type: 'localStorageChange', key, value: v });
      }, 60); // 60ms debounce
      sendQueue.set(key, t);
    } catch(e){}
  }

  // Bulk write helper - apply an object of key->value into localStorage
  window.__r_ui_applyBulk = function(all) {
    try {
      if (!all || typeof all !== 'object') return;
      for (const k in all) {
        if (!Object.prototype.hasOwnProperty.call(all, k)) continue;
        const v = all[k];
        if (v == null) {
          try { localStorage.removeItem(k); } catch(e){}
        } else {
          try { localStorage.setItem(k, v); } catch(e){}
        }
        // update lastSent map so we don't immediately re-publish identical values back out
        try { lastSent.set(k, v == null ? null : String(v)); } catch(e){}
      }
      console.log('R-UI iframe applied bulk storage', all);
    } catch(e) { console.error(e); }
  };

  // Listen for incoming messages from parent (outer bookmarklet)
  window.addEventListener('message', function(ev) {
    // Optionally restrict by origin:
    // if (ev.origin !== 'https://therrweb.github.io') return;
    const msg = ev.data;
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'bulk_init' && msg.all) {
      // apply everything
      window.__r_ui_applyBulk(msg.all);
    } else if (msg.type === 'storage_event') {
      // single key changed on therrweb -> sync locally
      try {
        if (msg.cleared) {
          localStorage.clear();
          // update lastSent map to avoid echo
          lastSent.clear();
        } else {
          if (msg.key == null) return;
          if (msg.newValue == null) {
            localStorage.removeItem(msg.key);
            lastSent.set(msg.key, null);
          } else {
            localStorage.setItem(msg.key, msg.newValue);
            lastSent.set(msg.key, String(msg.newValue));
          }
        }
      } catch(e){}
    } else if (msg.type === 'r_ui_init_state' && msg.value != null) {
      // backward-compat single-key init
      try { localStorage.setItem('r_ui_state', msg.value); lastSent.set('r_ui_state', String(msg.value)); } catch(e){}
    }
  }, false);

  // Monkey-patch localStorage.setItem/removeItem to publish changes if not already patched
  (function patchStorage() {
    try {
      // detect if we've already patched by checking a symbol
      if (Storage.prototype.__r_ui_patched) return;
      const _set = Storage.prototype.setItem;
      const _remove = Storage.prototype.removeItem;

      Storage.prototype.setItem = function(k, v) {
        try {
          _set.call(this, k, v);
        } catch(e){}
        // publish, but don't publish keys that belong to your own internal bookkeeping if you want
        publishLocalChange(k, v);
      };

      Storage.prototype.removeItem = function(k) {
        try { _remove.call(this, k); } catch(e){}
        publishLocalChange(k, null);
      };

      // mark patched to prevent double-patch
      try { Storage.prototype.__r_ui_patched = true; } catch(e){}
    } catch(e) { console.warn('R-UI: storage patch failed', e); }
  })();

  // Also expose a function your app can call instead of relying on patched storage
  window.__r_ui_publishChange = publishLocalChange;

})();
