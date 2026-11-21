// Setup screen logic. Runs on the local shell page only. Rust commands live in
// src-tauri/src/lib.rs.
(function () {
  "use strict";

  var THEME_KEY = "openmeet-desktop-theme";
  var params = new URLSearchParams(window.location.search);
  var changing = params.get("change") === "1";
  var state = null;

  function $(id) {
    return document.getElementById(id);
  }

  function invoke(cmd, args) {
    var internals = window.__TAURI_INTERNALS__;
    if (!internals) {
      return Promise.reject("Open this page in the OpenMeet desktop app.");
    }
    return internals.invoke(cmd, args || {});
  }

  function errorText(error) {
    if (typeof error === "string") return error;
    if (error && error.message) return error.message;
    return "Something went wrong. Try again.";
  }

  function hostOf(url) {
    try {
      var parsed = new URL(url);
      return parsed.host;
    } catch (_) {
      return url;
    }
  }

  function show(id) {
    ["view-connecting", "view-offline", "view-setup", "view-locked"].forEach(function (view) {
      $(view).hidden = view !== id;
    });
  }

  function applyTheme(theme) {
    var root = document.documentElement;
    if (theme === "light" || theme === "dark") {
      root.dataset.theme = theme;
    } else {
      delete root.dataset.theme;
    }
    try {
      if (theme) window.localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}
  }

  function setBusy(button, busy, label) {
    button.disabled = busy;
    if (busy) {
      button.dataset.label = button.textContent;
      var spinner = document.createElement("span");
      spinner.className = "spinner";
      spinner.setAttribute("aria-hidden", "true");
      button.replaceChildren(spinner, document.createTextNode(label));
    } else if (button.dataset.label) {
      button.textContent = button.dataset.label;
    }
  }

  function showSetup() {
    show("view-setup");
    var input = $("server");
    if (state && state.server && !input.value) input.value = hostOf(state.server);
    $("setup-title").textContent = changing ? "Change server" : "Connect to OpenMeet";
    $("cancel").hidden = !(changing && state && state.server);
    input.focus();
    input.select();
  }

  function connect() {
    show("view-connecting");
    $("connecting-host").textContent = hostOf(state.server);
    invoke("open_server").catch(function (error) {
      show("view-offline");
      $("offline-message").textContent = errorText(error);
      $("change").hidden = state.locked;
      $("offline-locked").hidden = !state.locked;
    });
  }

  function setError(message) {
    var input = $("server");
    var error = $("server-error");
    error.textContent = message || "";
    error.hidden = !message;
    $("server-hint").hidden = Boolean(message);
    if (message) {
      input.setAttribute("aria-invalid", "true");
    } else {
      input.removeAttribute("aria-invalid");
    }
  }

  $("view-setup").addEventListener("submit", function (event) {
    event.preventDefault();
    var value = $("server").value.trim();
    if (!value) {
      setError("Enter your server address.");
      $("server").focus();
      return;
    }
    setError("");
    var button = $("connect");
    setBusy(button, true, "Checking");
    invoke("save_server", { url: value }).catch(function (error) {
      setBusy(button, false);
      setError(errorText(error));
      $("server").focus();
    });
  });

  $("server").addEventListener("input", function () {
    if (!$("server-error").hidden) setError("");
  });

  $("retry").addEventListener("click", connect);
  $("change").addEventListener("click", function () {
    changing = true;
    showSetup();
  });
  $("cancel").addEventListener("click", connect);
  $("locked-back").addEventListener("click", connect);

  invoke("shell_state")
    .then(function (result) {
      state = result;
      applyTheme(state.theme);
      $("version").textContent = "OpenMeet desktop " + state.version;

      if (changing && state.locked && state.server) {
        show("view-locked");
        $("locked-host").textContent = hostOf(state.server);
      } else if (changing || !state.server) {
        showSetup();
      } else {
        connect();
      }
    })
    .catch(function (error) {
      state = { locked: false, server: null };
      showSetup();
      setError(errorText(error));
    });
})();
