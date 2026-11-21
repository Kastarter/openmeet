// Injected into every page the main window loads. It only does something on
// the OpenMeet server's own pages: the app grants IPC to that origin alone, so
// on any other origin (for example a sign-in provider) every call is rejected
// and the script goes quiet.
(function () {
  "use strict";
  if (window.__openMeetDesktopBridge) return;
  window.__openMeetDesktopBridge = true;

  var protocol = window.location.protocol;
  var host = window.location.hostname;
  if (protocol !== "http:" && protocol !== "https:") return;
  if (host === "tauri.localhost") return;

  function invoke(cmd, args) {
    var internals = window.__TAURI_INTERNALS__;
    if (!internals || typeof internals.invoke !== "function") {
      return Promise.reject(new Error("desktop bridge unavailable"));
    }
    return internals.invoke(cmd, args || {});
  }

  try {
    document.documentElement.dataset.openmeetDesktop = "1";
  } catch (_) {}

  // Web Notification API -> native notifications.
  function DesktopNotification(title, options) {
    options = options || {};
    this.title = String(title || "");
    this.body = options.body ? String(options.body) : "";
    this.tag = options.tag || "";
    this.onclick = null;
    this.onclose = null;
    this.onerror = null;
    this.onshow = null;
    var self = this;
    invoke("desktop_notify", { title: this.title, body: this.body }).then(
      function () {
        if (typeof self.onshow === "function") self.onshow();
      },
      function () {
        if (typeof self.onerror === "function") self.onerror();
      },
    );
  }
  DesktopNotification.permission = "granted";
  DesktopNotification.requestPermission = function (callback) {
    if (typeof callback === "function") callback("granted");
    return Promise.resolve("granted");
  };
  DesktopNotification.prototype.close = function () {};
  DesktopNotification.prototype.addEventListener = function () {};
  DesktopNotification.prototype.removeEventListener = function () {};
  try {
    Object.defineProperty(window, "Notification", {
      configurable: true,
      value: DesktopNotification,
      writable: true,
    });
  } catch (_) {}

  // Badging API -> dock or taskbar badge.
  var lastBadge = -1;
  function setBadge(count) {
    var value = Math.max(0, Math.floor(Number(count) || 0));
    if (value === lastBadge) return Promise.resolve();
    lastBadge = value;
    return invoke("desktop_badge", { count: value }).catch(function () {});
  }
  try {
    navigator.setAppBadge = function (count) {
      return setBadge(count === undefined ? 1 : count);
    };
    navigator.clearAppBadge = function () {
      return setBadge(0);
    };
  } catch (_) {}

  // Report the web app's theme so the setup page and title bar match it.
  var lastTheme = null;
  function syncTheme() {
    // The web app sets a "light" or "dark" class on <html> (resolved from
    // its own setting, default light), so read that rather than storage.
    var classes = document.documentElement.classList;
    var theme = classes.contains("dark") ? "dark" : classes.contains("light") ? "light" : null;
    if (!theme || theme === lastTheme) return;
    lastTheme = theme;
    invoke("desktop_theme", { theme: theme }).catch(function () {});
  }

  // Poll the notification ledger for the unread badge and for native alerts.
  // The web app's own bell polls the same endpoint.
  var SEEN_KEY = "openmeet-desktop-notified-at";
  var POLL_MS = 30000;
  var timer = null;
  var stopped = false;

  function readSeen() {
    try {
      return window.localStorage.getItem(SEEN_KEY);
    } catch (_) {
      return null;
    }
  }
  function writeSeen(value) {
    try {
      window.localStorage.setItem(SEEN_KEY, value);
    } catch (_) {}
  }

  function poll() {
    if (stopped) return;
    syncTheme();
    fetch("/api/notifications?limit=10", {
      cache: "no-store",
      credentials: "same-origin",
      headers: { accept: "application/json" },
    })
      .then(function (response) {
        if (response.status === 401 || response.status === 403) {
          setBadge(0);
          return null;
        }
        return response.ok ? response.json() : null;
      })
      .then(function (payload) {
        var data = payload && payload.data;
        if (!data || !Array.isArray(data.notifications)) return;
        setBadge(data.unreadCount);

        var seen = readSeen();
        var newest = seen;
        var fresh = [];
        data.notifications.forEach(function (item) {
          if (!item || item.readAt || !item.createdAt) return;
          if (!newest || item.createdAt > newest) newest = item.createdAt;
          if (seen && item.createdAt > seen) fresh.push(item);
        });
        if (newest && newest !== seen) writeSeen(newest);
        // The first poll on this server only records a baseline, so old
        // notifications do not pop up on every launch.
        if (!seen || fresh.length === 0 || document.hasFocus()) return;

        if (fresh.length > 3) {
          invoke("desktop_notify", {
            title: "OpenMeet",
            body: fresh.length + " new notifications",
          }).catch(function () {});
          return;
        }
        fresh.reverse().forEach(function (item) {
          invoke("desktop_notify", {
            title: String(item.title || "OpenMeet"),
            body: String(item.body || ""),
          }).catch(function () {});
        });
      })
      .catch(function () {})
      .then(schedule, schedule);
  }

  function schedule() {
    if (stopped) return;
    if (timer) window.clearTimeout(timer);
    timer = window.setTimeout(poll, POLL_MS);
  }

  function start() {
    // Probe once. If this origin is not the configured server, IPC is denied
    // and the bridge stays idle.
    invoke("desktop_hello")
      .then(function () {
        poll();
        document.addEventListener("visibilitychange", function () {
          if (document.visibilityState === "visible") syncTheme();
        });
        // Theme changes toggle the class on <html>.
        new MutationObserver(syncTheme).observe(document.documentElement, {
          attributeFilter: ["class"],
          attributes: true,
        });
      })
      .catch(function () {
        stopped = true;
      });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
