// Theme toggle, floating nav and phone menu, copy button, the hero demo
// frame and the GitHub star count. The page reads fine without this script.

(function () {
  const root = document.documentElement;

  // Theme
  const toggle = document.getElementById("theme-toggle");
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const currentTheme = () => root.dataset.theme || (media.matches ? "dark" : "light");
  const updateThemeLabel = () => {
    toggle.setAttribute("aria-label", `Switch to ${currentTheme() === "dark" ? "light" : "dark"} theme`);
  };
  if (toggle) {
    updateThemeLabel();
    media.addEventListener("change", updateThemeLabel);
    toggle.addEventListener("click", () => {
      const next = currentTheme() === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("openmeet-site-theme", next);
      } catch (error) {
        // Private windows can block storage; the theme still applies for this visit.
      }
      updateThemeLabel();
    });
  }

  // Nav: translucent once the page scrolls, and a menu on small screens.
  const nav = document.getElementById("nav");
  const menu = document.getElementById("nav-menu");
  const menuToggle = document.getElementById("menu-toggle");

  function onScroll() {
    nav.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (menuToggle && menu) {
    menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuToggle.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target)) setMenu(false);
    });
  }

  // Copy the install command.
  for (const button of document.querySelectorAll("[data-copy]")) {
    const label = button.querySelector("span");
    button.addEventListener("click", async () => {
      const source = document.getElementById(button.dataset.copy);
      if (!source) return;
      try {
        await navigator.clipboard.writeText(source.textContent.trim());
        label.textContent = "Copied";
      } catch (error) {
        label.textContent = "Select and copy";
      }
      window.setTimeout(() => {
        label.textContent = "Copy";
      }, 1600);
    });
  }

  // Hero: the live demo (apps/site/demo, served at /demo/). The poster holds
  // the frame; the iframe loads once the frame nears the viewport, on screens
  // wider than a phone. Phones keep the poster, which opens /demo/ full screen.
  const stage = document.querySelector("[data-demo] .demo-stage");
  const desktop = window.matchMedia("(min-width: 761px)");
  let frame = null;

  function loadDemo(path) {
    if (frame || !stage || !desktop.matches) return;
    frame = document.createElement("iframe");
    frame.title = "OpenMeet demo";
    frame.src = "/demo/?embed=1&theme=" + currentTheme() + "#" + (path || "/chat?room=room-dispatch-launch");
    frame.setAttribute("allow", "clipboard-write");
    frame.addEventListener("load", () => stage.classList.add("is-ready"), { once: true });
    stage.appendChild(frame);
  }

  if (stage) {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting) || !desktop.matches) return;
          observer.disconnect();
          loadDemo();
        },
        { rootMargin: "600px 0px" },
      );
      observer.observe(stage);
      desktop.addEventListener("change", () => {
        if (desktop.matches && !frame) observer.observe(stage);
      });
    } else {
      loadDemo();
    }

    // The tabs above the window switch the demo to that screen. On phones
    // (no frame) they are plain links that open /demo/ full screen there.
    const tabs = [...document.querySelectorAll(".demo-tabs a")];
    for (const tab of tabs) {
      tab.addEventListener("click", (event) => {
        if (!desktop.matches) return;
        event.preventDefault();
        const path = tab.dataset.demoPath;
        tabs.forEach((other) => other.toggleAttribute("aria-current", other === tab));
        if (frame && frame.contentWindow) {
          // replace(), so the tab does not add a Back step to the page. The
          // address is absolute: a relative one resolves against this page.
          const here = frame.contentWindow.location;
          here.replace(here.href.split("#")[0] + "#" + path);
        } else {
          loadDemo(path);
        }
      });
    }

    // Follow the site's theme toggle inside the demo.
    if (toggle) {
      toggle.addEventListener("click", () => {
        if (frame && frame.contentWindow) {
          frame.contentWindow.postMessage({ theme: currentTheme(), type: "openmeet-demo-theme" }, window.location.origin);
        }
      });
    }
  }

  // GitHub stars, shown only once there are enough to mean something.
  const starCount = document.getElementById("star-count");
  if (starCount && window.fetch) {
    fetch("https://api.github.com/repos/Kastarter/openmeet", { headers: { Accept: "application/vnd.github+json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((repo) => {
        const stars = repo && repo.stargazers_count;
        if (!stars || stars < 50) return;
        starCount.textContent = stars >= 1000 ? `${(stars / 1000).toFixed(1).replace(/\.0$/, "")}K` : String(stars);
      })
      .catch(() => {});
  }
})();

// A closer look: filters and the full-size viewer.
(() => {
  const filters = [...document.querySelectorAll(".filter")];
  const cards = [...document.querySelectorAll(".gcard")];
  for (const filter of filters) {
    filter.addEventListener("click", () => {
      const value = filter.dataset.filter;
      filters.forEach((other) => other.setAttribute("aria-pressed", String(other === filter)));
      cards.forEach((card) => {
        card.hidden = value !== "all" && card.dataset.cat !== value;
      });
    });
  }
  const dialog = document.getElementById("zoom");
  const image = document.getElementById("zoom-img");
  if (!dialog || !image || typeof dialog.showModal !== "function") return;
  for (const button of document.querySelectorAll(".gcard-zoom")) {
    button.addEventListener("click", () => {
      image.src = button.dataset.zoom;
      image.alt = button.dataset.zoomAlt || "";
      dialog.showModal();
    });
  }
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
})();
