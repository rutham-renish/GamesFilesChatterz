// ---------------- auth, signup/signin, delete, save/load, signout (account features) ----------------
document.addEventListener("DOMContentLoaded", () => {
  // 0) First-time setup
  if (localStorage.getItem("r-touch") === null) localStorage.setItem("r-touch", "on");

  // 1) Firebase Initialization
  const firebaseConfig = {
    apiKey: "AIzaSyB1OXqvU6bi9cp-aPs6AGNnCaTGwHtkuUs",
    authDomain: "therrweb.firebaseapp.com",
    projectId: "therrweb",
    storageBucket: "therrweb",
    messagingSenderId: "77162554401",
    appId: "1:77162554401:web:4462bfcbbee40167b9af60",
    measurementId: "G-WC9WXR0CY5"
  };
  if (!(window.firebase && firebase.apps && firebase.apps.length)) {
    firebase.initializeApp(firebaseConfig);
  }

  // 1.a) Force LOCAL persistence
  firebase.auth().setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(console.error);

  // Public pages that DO NOT require auth
  const publicPages = ["/", "/index.html", "/settings/login.html"];
  const currentPath = window.location.pathname;

  const db = firebase.firestore();

  // UI helpers: signed-in / signed-out
  const userFullNameSpan = document.getElementById("user-fullname");

  async function handleSignedIn(user) {
    try {
      if (userFullNameSpan) userFullNameSpan.textContent = user.displayName || "";

      const signedOutView = document.getElementById("auth-container");
      const signedInView  = document.getElementById("user-controls");
      const userEmailSpan = document.getElementById("user-email");
      const userUidSpan   = document.getElementById("user-uid");
      if (signedOutView && signedInView) {
        signedOutView.style.display = "none";
        signedInView.style.display  = "block";
      }
      if (userEmailSpan) userEmailSpan.textContent = user.email;
      if (userUidSpan)   userUidSpan.textContent   = user.uid;
    } catch (err) {
      console.error("handleSignedIn error:", err);
      handleSignedOut();
    }
  }

  function handleSignedOut() {
    if (userFullNameSpan) userFullNameSpan.textContent = "";
    const signedOutView = document.getElementById("auth-container");
    const signedInView  = document.getElementById("user-controls");
    if (signedOutView && signedInView) {
      signedOutView.style.display = "block";
      signedInView.style.display  = "none";
    }
  }

  // Unified auth-state handling: block unverified users (unless just-signed-up in this tab short window)
  async function unifiedAuthHandler(user) {
    if (!user) {
      handleSignedOut();
      if (!publicPages.includes(currentPath)) {
        const target = window.location.pathname + window.location.search + window.location.hash;
        window.location.replace("/settings/login.html?redirect=" + encodeURIComponent(target));
      }
      return;
    }

    try { await user.reload(); } catch (e) { console.warn("user.reload() failed:", e); }

    const justSignedUp = sessionStorage.getItem("rr_just_signed_up") === "1";

    if (!user.emailVerified) {
      if (justSignedUp) {
        // allow the short-lived verification UI flow (signup/signin handlers will show verify UI),
        // but don't grant long-term access here.
        handleSignedOut(); // keep app blocked
        return;
      }

      // Not just-signed-up: sign out immediately and redirect if protected
      try { await firebase.auth().signOut(); } catch (e) { console.warn("Auto sign-out failed:", e); }
      handleSignedOut();
      if (!publicPages.includes(currentPath)) {
        const target = window.location.pathname + window.location.search + window.location.hash;
        window.location.replace("/settings/login.html?redirect=" + encodeURIComponent(target));
      }
      return;
    }

    // Verified user → normal flow
    await handleSignedIn(user);
  }

  firebase.auth().onAuthStateChanged(async (u) => {
    try { await unifiedAuthHandler(u); } catch (e) { console.error("unifiedAuthHandler error:", e); handleSignedOut(); }
  });

  // 3) Account-page logic — element refs
  const emailSigninInput    = document.querySelector(".email-signin");
  const passwordSigninInput = document.querySelector(".password-signin");
  const emailSignupInput    = document.querySelector(".email-signup");
  const passwordSignupInput = document.querySelector(".password-signup");
  const nameSignupInput     = document.querySelector(".name-signup");
  const termsCheckbox       = document.getElementById("terms-checkbox"); // requires this element in signup HTML

  // change-email button (element must exist in settings HTML) — not used now, you said we'll come back
  const changeEmailBtn      = document.getElementById("change-email");

  const signInBtn           = document.querySelector(".sign-in-btn");
  const signUpBtn           = document.querySelector(".sign-up-btn");
  const forgotPasswordBtn   = document.querySelector(".forgot-password-btn");

  const errorLoginMsg       = document.querySelector(".flip-card__front .error-message");
  const errorSignupMsg      = document.querySelector(".flip-card__back .error-message");

  const changePasswordBtn   = document.getElementById("change-password");
  const deleteAccountBtn    = document.getElementById("delete-account");
  const saveBtn             = document.getElementById("save-game-data");
  const loadBtn             = document.getElementById("load-game-data");
  const signOutBtn          = document.getElementById("sign-out");
  const clearLocalBtn       = document.getElementById("clear-local-btn");
  const clearFirestoreBtn   = document.getElementById("clear-firestore-btn");

  // Helpers for the reset→verify→delete flow
  // Key format: "rr_reset_<email_lower>"
  function resetKeyFor(email) {
    return "rr_reset_" + (email || "").toLowerCase();
  }
  function setResetExpiry(email, msFromNow = 120_000) {
    try { localStorage.setItem(resetKeyFor(email), String(Date.now() + msFromNow)); } catch (e) { console.warn("localStorage set failed", e); }
  }
  function getResetExpiry(email) {
    const v = localStorage.getItem(resetKeyFor(email));
    return v ? parseInt(v, 10) || 0 : 0;
  }
  function clearResetExpiry(email) {
    try { localStorage.removeItem(resetKeyFor(email)); } catch (e) { /* ignore */ }
  }

  // Only attach handlers if the account UI exists on this page
  if (emailSigninInput && signInBtn && signUpBtn) {

    // Verification UI helpers (setupVerifyUI remains)
    let verifyPoll = null;
    let resendTimer = null;
    let deleteCountdownTimer = null;

    function clearVerifyTimers() {
      if (verifyPoll) { clearInterval(verifyPoll); verifyPoll = null; }
      if (resendTimer) { clearInterval(resendTimer); resendTimer = null; }
      if (deleteCountdownTimer) { clearInterval(deleteCountdownTimer); deleteCountdownTimer = null; }
    }

    // Attempt client-side delete of user + userdata
    async function attemptDeleteAccountAndData(userObj) {
      try {
        const cur = firebase.auth().currentUser || userObj;
        if (!cur) {
          console.warn("No current user to delete.");
          return false;
        }
        const uid = cur.uid;

        // Delete userdata doc
        try { await db.collection("userdata").doc(uid).delete().catch(()=>{}); } catch(e){ console.warn("delete userdata failed", e); }

        // Delete auth user
        try {
          await cur.delete();
        } catch (e) {
          console.warn("cur.delete() failed:", e);
          // If deletion fails due to requires-recent-login, sign them out instead.
          try { await firebase.auth().signOut(); } catch(_) {}
          return false;
        }
        // Remove any local reset flag for that email
        clearResetExpiry(cur.email);
        return true;
      } catch (err) {
        console.error("attemptDeleteAccountAndData error:", err);
        return false;
      }
    }

    function setupVerifyUI(userObj) {
      clearVerifyTimers();
      const wrapper = document.querySelector(".wrapper");
      const ev = document.getElementById("email-verify");
      const evEmail = document.getElementById("ev-email");
      const evStatus = document.getElementById("ev-status");
      const resendBtn = document.getElementById("ev-resend");
      const cancelBtn = document.getElementById("ev-cancel");

      if (wrapper) wrapper.style.display = "none";
      if (ev) ev.style.display = "block";
      const email = (userObj && userObj.email) || "";
      if (evEmail) evEmail.textContent = email;
      if (evStatus) evStatus.textContent = "Verification email sent. Check your inbox.";

      // --- Resend cooldown + behavior ---
      let secs = 60;
      if (resendBtn) {
        resendBtn.disabled = true;
        resendBtn.textContent = `Resend (${secs})`;
        resendTimer = setInterval(() => {
          secs--;
          if (secs <= 0) { clearInterval(resendTimer); resendTimer = null; resendBtn.disabled = false; resendBtn.textContent = "Resend"; }
          else resendBtn.textContent = `Resend (${secs})`;
        }, 1000);

        resendBtn.onclick = async () => {
          try {
            const cur = firebase.auth().currentUser || userObj;
            if (cur) {
              await cur.sendEmailVerification();
            } else {
              // as fallback, call sendEmailVerification on userObj if available
              if (userObj && userObj.sendEmailVerification) await userObj.sendEmailVerification();
            }
            if (evStatus) evStatus.textContent = "Verification email resent.";
            // RESET the 2-minute expiry if this reset flow was initiated for this email:
            setResetExpiry(email, 120000);
          } catch (e) {
            console.error("Resend failed:", e);
            if (evStatus) evStatus.textContent = "Resend failed — try again later.";
          }
          // restart local cooldown UI
          secs = 60;
          resendBtn.disabled = true;
          resendBtn.textContent = `Resend (${secs})`;
          if (resendTimer) clearInterval(resendTimer);
          resendTimer = setInterval(() => {
            secs--;
            if (secs <= 0) { clearInterval(resendTimer); resendTimer = null; resendBtn.disabled = false; resendBtn.textContent = "Resend"; }
            else resendBtn.textContent = `Resend (${secs})`;
          }, 1000);
        };
      }

      // Cancel: behave as earlier (delete user client-side OR sign out fallback)
      if (cancelBtn) {
        cancelBtn.onclick = async () => {
          try {
            const cur = firebase.auth().currentUser || userObj;
            if (!cur) {
              if (ev) ev.style.display = "none";
              if (wrapper) wrapper.style.display = "block";
              clearVerifyTimers();
              return;
            }
            const uid = cur.uid;
            // delete userdata by uid only
            try { await db.collection("userdata").doc(uid).delete().catch(()=>{}); } catch(e){ console.warn("delete userdata failed", e); }
            try { await cur.delete(); }
            catch (e) {
              console.warn("cur.delete() failed (may require reauth):", e);
              try { await firebase.auth().signOut(); } catch (_) {}
            } finally {
              // cleanup any reset expiry flag
              clearResetExpiry(cur.email);
            }
          } catch (err) {
            console.error("Cancel-delete flow error:", err);
            try { await firebase.auth().signOut(); } catch (_) {}
          } finally {
            if (ev) ev.style.display = "none";
            if (wrapper) wrapper.style.display = "block";
            clearVerifyTimers();
            sessionStorage.removeItem("rr_pending_fullName");
            sessionStorage.removeItem("rr_just_signed_up");
          }
        };
      }

      // --- Deletion countdown logic if this sign-in was preceded by a password-reset ---
      const resetExpiry = getResetExpiry(email); // 0 if none
      if (resetExpiry && resetExpiry > Date.now()) {
        // There is a reset expiry — compute remaining
        let remainingMs = resetExpiry - Date.now();
        if (evStatus) evStatus.textContent = `You must verify within ${Math.ceil(remainingMs/1000)}s or your account will be deleted.`;
        deleteCountdownTimer = setInterval(async () => {
          remainingMs = resetExpiry - Date.now();
          if (remainingMs <= 0) {
            clearVerifyTimers();
            // Re-check current user state and attempt deletion if still unverified
            try {
              const cur = firebase.auth().currentUser || userObj;
              if (cur) {
                await cur.reload();
                if (!cur.emailVerified) {
                  const ok = await attemptDeleteAccountAndData(cur);
                  if (ok) {
                    alert("Account not verified in time — it has been deleted.");
                    if (window.location) window.location.href = "/settings/login.html";
                    return;
                  } else {
                    // fallback: sign out and show message
                    try { await firebase.auth().signOut(); } catch(_) {}
                    alert("Account could not be deleted automatically. Please contact support.");
                    if (ev) ev.style.display = "none";
                    if (wrapper) wrapper.style.display = "block";
                    return;
                  }
                } else {
                  // already verified — cleanup and redirect
                  clearResetExpiry(email);
                }
              }
            } catch (e) {
              console.error("delete-on-expiry error:", e);
            }
          } else {
            if (evStatus) evStatus.textContent = `You must verify within ${Math.ceil(remainingMs/1000)}s or your account will be deleted.`;
          }
        }, 1000);
      } else if (resetExpiry && resetExpiry <= Date.now()) {
        // expiry already passed — attempt immediate deletion
        (async () => {
          try {
            const cur = firebase.auth().currentUser || userObj;
            if (cur) {
              await cur.reload();
              if (!cur.emailVerified) {
                const ok = await attemptDeleteAccountAndData(cur);
                if (ok) {
                  alert("Account not verified in time — it has been deleted.");
                  if (window.location) window.location.href = "/settings/login.html";
                  return;
                } else {
                  try { await firebase.auth().signOut(); } catch(_) {}
                }
              }
            }
          } catch(e) { console.error("immediate-delete error:", e); }
        })();
      }

      // Poll for verification every 3s (stops after ~6 minutes if not using reset expiry)
      let checks = 0;
      const maxChecks = 120;
      verifyPoll = setInterval(async () => {
        checks++;
        try {
          const cur = firebase.auth().currentUser || userObj;
          if (!cur) return;
          await cur.reload();
          if (cur.emailVerified) {
            // Verified — cleanup and redirect
            clearVerifyTimers();
            clearResetExpiry(cur.email);
            if (evStatus) evStatus.textContent = "Verified — redirecting...";
            sessionStorage.removeItem("rr_pending_fullName");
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
            return;
          } else if (checks >= maxChecks && !resetExpiry) {
            // if no reset expiry present, keep the normal long poll behavior
            clearVerifyTimers();
            if (evStatus) evStatus.textContent = "Still waiting for verification. You can resend or cancel.";
          }
        } catch (err) {
          console.error("Verification poll error:", err);
        }
      }, 3000);
    } // end setupVerifyUI

    // ---------- SIGN UP ----------
    signUpBtn.removeEventListener && signUpBtn.removeEventListener("click", null);
    signUpBtn.addEventListener("click", async () => {
      const fullName = (nameSignupInput && nameSignupInput.value || "").trim();
      const email    = (emailSignupInput && emailSignupInput.value || "").trim();
      const pwd      = (passwordSignupInput && passwordSignupInput.value || "");
      if (errorSignupMsg) errorSignupMsg.textContent = "";

      // Require Terms & Conditions checkbox
      if (!termsCheckbox || !termsCheckbox.checked) {
        if (errorSignupMsg) errorSignupMsg.textContent = "You must accept the Terms & Conditions to sign up.";
        return;
      }

      if (!fullName || !email || !pwd) {
        if (errorSignupMsg) errorSignupMsg.textContent = "Enter name, email and password.";
        return;
      }

      try {
        // create the account (account exists on Firebase now)
        const cred = await firebase.auth().createUserWithEmailAndPassword(email, pwd);
        const user = cred.user;

        // save displayName and userdata immediately
        try { await user.updateProfile({ displayName: fullName }); } catch (e) { console.warn("updateProfile failed:", e); }
        try { await db.collection("userdata").doc(user.uid).set({ fullName: fullName }, { merge: true }); } catch (e) { console.warn("saving userdata failed:", e); }

        // send verification email
        try { await user.sendEmailVerification(); } catch (e) { console.warn("sendEmailVerification:", e); }

        // keep a tiny short-lived window so auth listener won't immediately sign them out
        sessionStorage.setItem("rr_just_signed_up", "1");
        setTimeout(() => sessionStorage.removeItem("rr_just_signed_up"), 10000);

        // show verification UI and start polling
        setupVerifyUI(user);

      } catch (err) {
        console.error("signup error:", err);
        if (errorSignupMsg) {
          if (err.code === "auth/email-already-in-use") {
            errorSignupMsg.textContent = "Email already used, try to Sign IN";
          } else if (err.message && err.message.toLowerCase().includes("network error")) {
            errorSignupMsg.textContent = "There is a network issue, try again later.";
          } else {
            errorSignupMsg.textContent = err.message || "Signup failed.";
          }
        }
      }
    });

    // ---------- SIGN IN ----------
    signInBtn.removeEventListener && signInBtn.removeEventListener("click", null);
    signInBtn.addEventListener("click", async () => {
      const email = (emailSigninInput && emailSigninInput.value || "").trim();
      const pwd = (passwordSigninInput && passwordSigninInput.value) || "";
      if (errorLoginMsg) errorLoginMsg.textContent = "";

      try {
        const cred = await firebase.auth().signInWithEmailAndPassword(email, pwd);
        const user = cred.user;
        await user.reload();

        if (!user.emailVerified) {
          // send verification and show verify UI (block access)
          try { await user.sendEmailVerification(); } catch (e) { console.warn("sendEmailVerification:", e); }

          // allow a short window so unified handler doesn't immediately sign them out
          sessionStorage.setItem("rr_just_signed_up", "1");
          setTimeout(() => sessionStorage.removeItem("rr_just_signed_up"), 10000);

          // If this sign-in follows a password-reset (we stored an expiry key), keep that expiry
          // (forgot-password sets it). If none present, setupVerifyUI will poll normally.
          setupVerifyUI(user);
          return;
        }

        // verified -> go to redirect if provided, else show signed-in UI
        const params = new URLSearchParams(window.location.search);
        const redirect = params.get("redirect");
        if (redirect) {
          try { window.location.replace(decodeURIComponent(redirect)); } catch (e) { window.location.href = "/"; }
        } else {
          await handleSignedIn(user);
        }

      } catch (err) {
        console.error("signin error", err);
        if (errorLoginMsg) {
          if (["auth/invalid-email","auth/user-not-found","auth/wrong-password"].includes(err.code)) {
            errorLoginMsg.textContent = "Incorrect email or password.";
          } else if (err.code === "auth/user-disabled") {
            errorLoginMsg.textContent = "Your account has been disabled, Contact Support: therrweb@gmail.com";
          } else if (err.message && err.message.toLowerCase().includes("network error")) {
            errorLoginMsg.textContent = "There is a network issue, try again later.";
          } else {
            errorLoginMsg.textContent = err.message || "Sign-in failed.";
          }
        }
      }
    });

    // Forgot Password
    forgotPasswordBtn.addEventListener("click", async () => {
      const email = emailSigninInput.value.trim();
      if (!email) {
        errorLoginMsg.textContent = "Enter your email to reset password.";
        return;
      }
      try {
        await firebase.auth().sendPasswordResetEmail(email);

        // IMPORTANT: set a 2-minute expiry marker in localStorage for this email
        setResetExpiry(email, 120000); // 2 minutes from now (resets on resend)

        // Sign out to avoid stale session after reset is sent
        try { await firebase.auth().signOut(); } catch (e) { /* ignore */ }

        alert("Reset email sent. Check your inbox (and spam). You were signed out. After resetting your password, sign in again. If your account is unverified you will be required to verify your email within 2 minutes or the account will be deleted.");
        if (errorLoginMsg) errorLoginMsg.textContent = ""; // clear any message
      } catch (err) {
        console.error("Reset password error:", err);
        if (err.code === "auth/user-not-found") {
          errorLoginMsg.textContent = "No account found with that email.";
        } else {
          errorLoginMsg.textContent = "Network issue, try again later.";
        }
      }
    });

    // Change Password (this is only attached when changePasswordBtn exists)
    if (changePasswordBtn) {
      changePasswordBtn.addEventListener("click", () => {
        const u = firebase.auth().currentUser;
        if (u) {
          firebase.auth().sendPasswordResetEmail(u.email)
            .then(() => alert("Reset email sent."))
            .catch(() => {
              errorLoginMsg.textContent = "Network issue, try again later.";
            });
        }
      });
    }

    // NOTE: Change email feature paused per your last note (we can re-enable/modify later)
  } // end attach handlers block

  // Delete Account button (delete userdata only)
  if (deleteAccountBtn) {
    deleteAccountBtn.addEventListener("click", async () => {
      const u = firebase.auth().currentUser;
      if (!u) return;
      if (!confirm("Delete account AND all your cloud data?")) return;
      try {
        const uid = u.uid;
        // delete userdata by uid only
        await db.collection("userdata").doc(uid).delete().catch(()=>{});
        // delete auth user
        await u.delete();
        alert("Deleted account & data.");
        location.reload();
      } catch (e) {
        console.error("Error deleting account & data:", e);
        if (e && e.code === "auth/requires-recent-login") {
          alert("Unable to delete: please sign in again and try delete.");
        } else {
          alert("Error deleting: " + (e && e.message ? e.message : "Unknown error"));
        }
      }
    });
  }

  // Save Game Data
  if (saveBtn) {
    saveBtn.addEventListener("click", async () => {
      const u = firebase.auth().currentUser;
      if (!u) return alert("Sign in first.");
      try {
        await db.collection("userdata").doc(u.uid)
          .set(Object.fromEntries(Object.entries(localStorage)), { merge: true });
        alert("Data saved!");
      } catch {
        alert("Save failed, try again.");
      }
    });
  }

  // Load Game Data
  if (loadBtn) {
    loadBtn.addEventListener("click", async () => {
      const u = firebase.auth().currentUser;
      if (!u) return alert("Sign in first.");
      try {
        const snap = await db.collection("userdata").doc(u.uid).get();
        if (!snap.exists) throw new Error();
        localStorage.clear();
        Object.entries(snap.data()).forEach(([k,v]) => localStorage.setItem(k, v));
        alert("Data loaded!"); location.reload();
      } catch {
        alert("Load failed, try again.");
      }
    });
  }

  // Sign Out
  if (signOutBtn) {
    signOutBtn.addEventListener("click", () => {
      firebase.auth().signOut()
        .then(() => location.reload())
        .catch(e => { console.error(e); alert("Sign-out failed."); });
    });
  }

  // Clear LocalStorage
  if (clearLocalBtn) {
    clearLocalBtn.addEventListener("click", () => {
      if (confirm("Clear all localStorage?")) { localStorage.clear(); alert("Cleared."); }
    });
  }

  // Clear Firestore data (cloud userdata)
  if (clearFirestoreBtn) {
    clearFirestoreBtn.addEventListener("click", async () => {
      const u = firebase.auth().currentUser;
      if (!u) return alert("Sign in first.");
      if (!confirm("Delete cloud data?")) return;
      try {
        await db.collection("userdata").doc(u.uid).delete();
        alert("Cloud data deleted.");
      } catch {
        alert("Delete failed.");
      }
    });
  }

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
